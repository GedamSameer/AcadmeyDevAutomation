// tests/pages/EodFeedbackGate.js
//
// "Complete today's EOD feedback" — a blocking modal a trainer gets on landing in the
// workspace while any trainee in any of their running batches lacks today's coach
// update. It can't be dismissed (Escape does nothing, there is no close button); the only
// way past it is a RAG status for every pending trainee in every batch.
//
// Layout: one batch at a time, "<done>/<total> · Batch <i>/<n>" in the header, a list of
// trainee buttons named "<Name> Pending" / "<Name> On track" on the left, the RAG form on
// the right with "Save and next trainee". Finishing a batch does NOT move on to the next
// one — "Next batch" has to be clicked.

const { expect } = require('@playwright/test');

const { TIMEOUTS } = require('../support/config');

class EodFeedbackGate {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.title = page.getByRole('heading', { name: /Complete today['’]s EOD feedback/i });
    this.counter = page.getByText(/^\d+\/\d+ · Batch \d+\/\d+$/);
    this.pending = page.getByRole('button', { name: /\sPending$/ });
    this.onTrack = page.getByRole('button', { name: 'On track', exact: true });
    this.save = page.getByRole('button', { name: 'Save and next trainee' });
    this.nextBatch = page.getByRole('button', { name: 'Next batch' });
    this.prevBatch = page.getByRole('button', { name: 'Previous batch' });
  }

  /**
   * Clear the gate if it shows, marking every pending trainee "On track". A no-op when it
   * doesn't appear. Returns how many trainees were updated.
   */
  async completeIfShown({ appearTimeout = 10000, maxSteps = 200 } = {}) {
    const shown = await this.title
      .waitFor({ state: 'visible', timeout: appearTimeout })
      .then(() => true)
      .catch(() => false);
    if (!shown) return 0;

    let updated = 0;
    let reloaded = false;
    // Batches seen with nothing pending, keyed on their "Batch i/n" — once that covers
    // every batch, the gate should be gone.
    const cleared = new Set();

    for (let step = 0; step < maxSteps; step++) {
      if (!(await this.title.isVisible())) break;

      const header = (await this.counter.innerText({ timeout: 2000 }).catch(() => '')).trim();
      const [, , , index, count] =
        header.match(/^(\d+)\/(\d+) · Batch (\d+)\/(\d+)$/) || [];

      if ((await this.pending.count()) > 0) {
        // The modal closes itself the moment the last pending trainee is saved, so any of
        // these can find its target gone. Every step is bounded; a failure only counts when
        // the gate is still up afterwards.
        try {
          const trainee = this.pending.first();
          const name = (await trainee.innerText({ timeout: 2000 }))
            .replace(/\s*Pending\s*$/, '').trim();
          await trainee.click({ timeout: 5000 });
          await this.onTrack.click({ timeout: 5000 });
          await this.save.click({ timeout: 5000 });
          // Saved once the trainee's list entry stops saying Pending (or the gate closes).
          await expect(this.page.getByRole('button', { name: `${name} Pending`, exact: true }))
            .toBeHidden({ timeout: TIMEOUTS.DIALOG });
          updated++;
        } catch (err) {
          if (await this.title.isVisible()) throw err;
          updated++;
          break;
        }
        continue;
      }

      if (index) cleared.add(index);
      if (count && cleared.size >= Number(count)) {
        // Every batch is done but the modal is still up — it only re-checks on load.
        expect(reloaded, `EOD gate still up after all ${count} batches were updated`).toBe(false);
        reloaded = true;
        await this.page.reload({ waitUntil: 'networkidle' });
        cleared.clear();
        const back = await this.title
          .waitFor({ state: 'visible', timeout: appearTimeout })
          .then(() => true)
          .catch(() => false);
        if (!back) break;
        continue;
      }

      // Nothing pending here — walk forward, wrapping to the start once at the end.
      const enabled = (btn) => btn.isEnabled({ timeout: 2000 }).catch(() => false);
      if (await enabled(this.nextBatch)) {
        await this.nextBatch.click({ timeout: 5000 });
      } else if (await enabled(this.prevBatch)) {
        while (await enabled(this.prevBatch)) await this.prevBatch.click({ timeout: 5000 });
      } else if (!(await this.title.isVisible())) {
        break;
      } else {
        throw new Error(`EOD gate (${header || 'no batch header'}) has nothing pending and nowhere to go`);
      }
      await expect(this.counter).not.toHaveText(header, { timeout: TIMEOUTS.DIALOG }).catch(() => {});
    }

    await expect(this.title, 'EOD feedback gate cleared').toBeHidden({ timeout: TIMEOUTS.LIST });
    console.log(`EOD feedback gate: marked ${updated} trainee(s) On track`);
    return updated;
  }
}

module.exports = { EodFeedbackGate };
