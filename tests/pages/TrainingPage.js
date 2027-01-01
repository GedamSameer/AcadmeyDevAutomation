// tests/pages/TrainingPage.js
//
// Everything the trainee sees once logged in: the join gate, and Day 1 itself.

const { expect } = require('@playwright/test');

const { LIMITS, TIMEOUTS } = require('../support/config');
const { BasePage } = require('./BasePage');

class TrainingPage extends BasePage {
  constructor(page) {
    super(page);
    this.batchCode = page.getByRole('textbox', { name: 'Batch code' });
    this.verifyAndStart = page.getByRole('button', { name: 'Verify & start training' });
    this.continueTraining = page.getByRole('link', { name: /Continue Training/i }).first();
    // The daily check-in popup. Traya shows it as soon as the trainee lands in the workspace.
    // Now a "What are you planning to do today?" textbox (the old #checkin-remark id is gone).
    this.checkInRemark = page.getByRole('textbox', { name: /what are you planning to do today/i });
    this.checkInAndStart = page.getByRole('button', { name: /^\s*Check in (&|and) start (the )?day\s*$/i });
    // The Day 1 "Profiling" questionnaire: numbered questions ("1. Employee ID"), each a
    // free-text box or a row of choice buttons, and one Submit at the bottom. The boxes
    // have no labels or stable ids, so each is located through its question's text.
    this.submitResponses = page.getByRole('button', { name: 'Submit responses' });
    this.profilingQuestions = page.getByRole('main').locator('p').filter({ hasText: /^\s*\d+\.\s+\S/ });
  }

  /**
   * Fills the check-in popup if it shows up; otherwise carries on with the normal flow.
   * Returns whether it was there.
   */
  async checkIn(remark = 'Good Morning') {
    const prompted = await this.checkInRemark
      .waitFor({ state: 'visible', timeout: TIMEOUTS.DIALOG })
      .then(() => true, () => false);
    if (!prompted) {
      console.log('No check-in popup — continuing');
      return false;
    }

    await this.checkInRemark.fill(remark);

    await expect(this.checkInAndStart).toBeEnabled();
    await this.checkInAndStart.click();
    await expect(this.checkInRemark).toBeHidden({ timeout: TIMEOUTS.NAV });
    return true;
  }

  /**
   * The join gate a trainee can hit before any content unlocks. Traya no longer shows it
   * to a trainee the trainer already put in a batch — they land straight on the home page
   * with Continue Training — so wait for whichever arrives and only fill the gate if it did.
   */
  async joinBatch(batchCode) {
    await expect(this.batchCode.or(this.continueTraining).first())
      .toBeVisible({ timeout: TIMEOUTS.NAV });
    if (!(await this.batchCode.isVisible())) {
      console.log('No batch-code gate — trainee is already in the batch');
      return;
    }
    await this.batchCode.fill(batchCode);

    await expect(this.verifyAndStart).toBeEnabled();
    await this.verifyAndStart.click();

    // Gate cleared — the trainee is in the batch.
    // TODO: extend past this point once the module / quiz steps are recorded.
    await expect(this.batchCode).toBeHidden({ timeout: TIMEOUTS.NAV });
  }

  /**
   * Click through a slide deck, if the open resource has one. The deck lives in an iframe
   * ("Day 1 - Welcome To Traya") — 31 slides on Day 1. Returns how many slides were turned.
   *
   * Slides are advanced the way a reader does it: a click on the right-hand side of the
   * slide, vertically centred, rather than on the deck's Next page control. That control is
   * still read — never clicked — because its state is what says whether a slide is left.
   */
  async pageThroughDeck() {
    const deck = this.page.locator('iframe').first();
    if (!(await deck.count())) return 0;

    await deck.scrollIntoViewIfNeeded().catch(() => {});
    const next = deck.contentFrame().getByRole('button', { name: 'Next page' });
    let slides = 0;

    while (
      slides < LIMITS.MAX_DECK_PAGES &&
      (await next.isVisible().catch(() => false)) &&
      (await next.isEnabled().catch(() => false))
    ) {
      const slide = await deck.boundingBox();
      if (!slide) break;

      // 90% across, halfway down — inside the slide, clear of the edge.
      await this.page.mouse.click(slide.x + slide.width * 0.9, slide.y + slide.height / 2);
      slides++;
      await this.page.waitForTimeout(500);
    }

    return slides;
  }

  /**
   * Walk the trainee's day: open each resource in turn, read it, mark it done, and stop at
   * the first test. Returns the "Start test" button, or null if no test came up.
   *
   * Every resource offers exactly one of four things, so the loop just follows whichever
   * the screen shows:
   *   "Continue to <resource>"      the entry point on /learn
   *   a deck + "Review first (Ns)"  a *disabled* countdown that becomes "Mark done"
   *   "Mark done"                   the step is complete
   *   "Start test"                  the end of the reading, and where we stop
   *
   * The countdown is why this is slow: two gates of ~2 minutes each stand before the test.
   */
  async workThroughTraining(profilingAnswers = {}) {
    await this.continueTraining.click();
    await this.afterEnteringTraining();

    for (let step = 1; step <= LIMITS.MAX_TRAINING_STEPS; step++) {
      const startTest = this.page.getByRole('button', { name: /^\s*Start test\s*$/i }).first();
      const markDone = this.page.getByRole('button', { name: /^\s*Mark done\s*$/i }).first();
      const continueTo = this.page.getByRole('button', { name: /^\s*Continue to / }).first();
      const review = this.page.getByRole('button', { name: /^\s*Review first \(\d+s\)/i }).first();

      await expect(
        startTest.or(markDone).or(continueTo).or(review).or(this.submitResponses).first(),
        'a training resource to act on'
      ).toBeVisible({ timeout: TIMEOUTS.BRANCH });

      if (await startTest.isVisible()) return startTest;

      if (await this.submitResponses.isVisible()) {
        const answered = await this.fillProfiling(profilingAnswers);
        console.log(`Training step ${step}: submitted the Profiling form (${answered} answers)`);
        continue;
      }

      if (await continueTo.isVisible()) {
        console.log(
          `Training step ${step}: ${(await continueTo.innerText()).replace(/\s+/g, ' ').trim()}`
        );
        await continueTo.click();
        await this.page.waitForTimeout(2000);
        continue;
      }

      const slides = await this.pageThroughDeck();
      if (slides) console.log(`Training step ${step}: paged ${slides} slide(s)`);

      // Wait out the review gate: the countdown turns into "Mark done" on its own.
      await expect(markDone.or(startTest).first(), 'review gate to open')
        .toBeVisible({ timeout: TIMEOUTS.REVIEW_GATE });

      if (await startTest.isVisible()) return startTest;
      await markDone.click();
      await this.page.waitForTimeout(2000);
    }

    return null;
  }

  /**
   * Fill and submit the Profiling questionnaire. `answers` maps question text (without its
   * number, e.g. "Employee ID") to the answer. For a choice question the answer is the
   * button's text. A question missing from `answers` still gets filled — "NA" for text, the
   * first option for a choice — so a new question on the form doesn't block Submit.
   * Returns how many questions were answered.
   */
  async fillProfiling(answers = {}) {
    await expect(this.profilingQuestions.first(), 'Profiling questions').toBeVisible();
    const count = await this.profilingQuestions.count();

    for (let i = 0; i < count; i++) {
      const label = this.profilingQuestions.nth(i);
      const question = (await label.innerText()).replace(/^\s*\d+\.\s*/, '').trim();
      const answer = answers[question];
      const block = label.locator('xpath=..');
      const textbox = block.locator('textarea, input');

      if (await textbox.count()) {
        await textbox.first().fill(answer ? String(answer) : 'NA');
        continue;
      }

      const choices = block.getByRole('button');
      const choice = answer ? choices.filter({ hasText: answer }).first() : choices.first();
      await expect(choice, `option "${answer ?? '(first)'}" for "${question}"`).toBeVisible();
      await choice.click();
    }

    await expect(this.submitResponses, 'Profiling form complete').toBeEnabled();
    await this.submitResponses.click();
    await expect(this.submitResponses, 'Profiling form submitted').toBeHidden({ timeout: TIMEOUTS.NAV });
    return count;
  }

  /** Hook for anything a tenant shows once Continue Training is clicked. Traya shows nothing. */
  async afterEnteringTraining() {}
}

module.exports = { TrainingPage };