import { describe, expect, it } from 'vitest';
import {
  calculateOnRoadPrice,
  calculateReferralFee,
  canLeaveGroup,
  canSubmitOrEditQuotation,
  GroupDriveDemoStore,
  rankQuotations,
} from '../index';
import { DEMO_USER_IDS } from '../seed-data';

describe('Pricing & Quotation Ranking', () => {
  it('computes on-road price accurately with discount', () => {
    expect(
      calculateOnRoadPrice({
        ex_showroom_price: 1874000,
        insurance_amount: 56500,
        registration_amount: 318500,
        discount_amount: 88000,
      })
    ).toBe(2161000);
  });

  it('ranks active quotations and highlights best offer', () => {
    const store = new GroupDriveDemoStore();
    const ranked = store.getRankedQuotationsForGroup(
      '66666666-6666-6666-6666-666666666601'
    );
    expect(ranked).toHaveLength(2);
    expect(ranked[0].is_best_offer).toBe(true);
    expect(ranked[0].on_road_price).toBe(2161000);
    expect(ranked[0].savings_vs_highest).toBe(28500);
    expect(ranked[1].is_best_offer).toBe(false);
  });

  it('filters out expired quotations when ranking', () => {
    const store = new GroupDriveDemoStore();
    const dealers = Object.fromEntries(store.getDealers().map((d) => [d.id, d]));
    const ranked = rankQuotations(
      [
        {
          id: 'q-expired',
          group_id: 'g1',
          dealer_id: dealers['55555555-5555-5555-5555-555555555501'].id,
          ex_showroom_price: 1000000,
          insurance_amount: 20000,
          registration_amount: 100000,
          discount_amount: 50000,
          on_road_price: 1070000,
          notes: '',
          valid_until: new Date(Date.now() - 10000).toISOString(),
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
      dealers
    );
    expect(ranked).toHaveLength(0);
  });
});

describe('Group Lifecycle & Business Rules', () => {
  it('auto-opens offer_phase when joining hits min_members (20)', () => {
    const store = new GroupDriveDemoStore();
    // Group 2 is at 19/20 forming
    const groupId = '66666666-6666-6666-6666-666666666602';
    const updated = store.joinGroup(groupId, DEMO_USER_IDS.BUYER_AARAV);
    expect(updated.current_members).toBe(20);
    expect(updated.status).toBe('offer_phase');

    // Cannot leave after offer_phase starts
    expect(() => store.leaveGroup(groupId, DEMO_USER_IDS.BUYER_AARAV)).toThrow(
      /offer phase/i
    );
  });

  it('allows leaving a forming group before offer phase', () => {
    const store = new GroupDriveDemoStore();
    const groupId = '66666666-6666-6666-6666-666666666603'; // 17/20 forming
    const membership = store.getUserMembership(groupId, DEMO_USER_IDS.BUYER_AARAV);
    const group = store.getGroupById(groupId)!;
    expect(canLeaveGroup(group, membership).allowed).toBe(true);

    const updated = store.leaveGroup(groupId, DEMO_USER_IDS.BUYER_AARAV);
    expect(updated.current_members).toBe(16);
  });

  it('prevents unapproved or mismatched-brand dealers from quoting', () => {
    const store = new GroupDriveDemoStore();
    const cretaGroup = store.getGroupById('66666666-6666-6666-6666-666666666601')!;
    const tataDealer = store
      .getDealers()
      .find((d) => d.id === '55555555-5555-5555-5555-555555555503')!;
    const pendingDealer = store
      .getDealers()
      .find((d) => d.id === '55555555-5555-5555-5555-555555555504')!;

    expect(canSubmitOrEditQuotation(cretaGroup, cretaGroup.car, tataDealer).allowed).toBe(
      false
    );
    expect(
      canSubmitOrEditQuotation(cretaGroup, cretaGroup.car, pendingDealer).allowed
    ).toBe(false);
  });

  it('keeps one active quotation per dealer per group and updates analytics', () => {
    const store = new GroupDriveDemoStore();
    const groupId = '66666666-6666-6666-6666-666666666601';
    const dealerId = '55555555-5555-5555-5555-555555555501';

    const beforeAnalytics = store.getAnalytics();
    store.upsertDealerQuotation(groupId, dealerId, {
      ex_showroom_price: 1874000,
      insurance_amount: 55000,
      registration_amount: 318500,
      discount_amount: 95000,
      notes: 'Updated aggressive quote',
      valid_days: 7,
    });
    const afterAnalytics = store.getAnalytics();
    expect(afterAnalytics.offers_received).toBe(beforeAnalytics.offers_received);

    const ranked = store.getRankedQuotationsForGroup(groupId);
    expect(ranked[0].dealer_id).toBe(dealerId);
    expect(ranked[0].on_road_price).toBe(2152500);
  });

  it('generates referral fee ONLY when dealer confirms a completed sale', () => {
    const store = new GroupDriveDemoStore();
    const groupId = '66666666-6666-6666-6666-666666666601';
    const quoteId = '77777777-7777-7777-7777-777777777702';
    const dealerId = '55555555-5555-5555-5555-555555555502';

    const initialOwed = store.getAnalytics().referral_fees_owed;
    const selection = store.selectOffer(groupId, quoteId, DEMO_USER_IDS.BUYER_AARAV);
    // Selection alone does NOT generate a referral fee
    expect(store.getAnalytics().referral_fees_owed).toBe(initialOwed);

    store.markSaleCompleted(selection.id, dealerId, 'INV-BLR-9999', 2161000);
    expect(store.getAnalytics().referral_fees_owed).toBe(initialOwed + 18000);
  });

  it('computes flat and percentage referral fees correctly', () => {
    expect(
      calculateReferralFee({ referral_fee_type: 'flat', referral_fee_value: 18000 }, 2000000)
    ).toBe(18000);
    expect(
      calculateReferralFee({ referral_fee_type: 'percent', referral_fee_value: 1.25 }, 1600000)
    ).toBe(20000);
  });
});
