import {
  calculateOnRoadPrice,
  calculateReferralFee,
  rankQuotations,
} from './pricing';
import {
  canJoinGroup,
  canLeaveGroup,
  canSelectOffer,
  canSubmitOrEditQuotation,
  computeAnalytics,
} from './rules';
import { createSeedDataset, DEMO_USER_IDS, type GroupDriveDataset } from './seed-data';
import type {
  AppNotification,
  Car,
  Dealer,
  Group,
  GroupStatus,
  GroupWithDetails,
  PlatformAnalytics,
  PurchaseTimeline,
  QualificationStatus,
  Quotation,
  RankedQuotation,
  ReferralFeeStatus,
  Sale,
  Selection,
  User,
  Variant,
  VerificationStatus,
} from './types';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
}

const STORAGE_KEY = 'groupdrive_demo_state_v1';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class GroupDriveDemoStore {
  private data: GroupDriveDataset;
  private listeners = new Set<() => void>();
  private storage?: StorageAdapter;
  private currentUserId: string = DEMO_USER_IDS.BUYER_AARAV;

  constructor(storage?: StorageAdapter, initialData?: GroupDriveDataset) {
    this.storage = storage;
    this.data = initialData ?? createSeedDataset();
  }

  async hydrate(): Promise<void> {
    if (!this.storage) return;
    try {
      const raw = await this.storage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          data: GroupDriveDataset;
          currentUserId: string;
        };
        if (parsed?.data?.groups && parsed?.data?.cars) {
          this.data = parsed.data;
          this.currentUserId = parsed.currentUserId || DEMO_USER_IDS.BUYER_AARAV;
          this.emit();
        }
      }
    } catch {
      // Ignore corrupt storage and stick to clean seed
    }
  }

  private async persist(): Promise<void> {
    if (!this.storage) return;
    try {
      await this.storage.setItem(
        STORAGE_KEY,
        JSON.stringify({ data: this.data, currentUserId: this.currentUserId })
      );
    } catch {
      // Non-fatal in constrained environments
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    void this.persist();
    for (const listener of this.listeners) {
      listener();
    }
  }

  resetToSeed(): void {
    this.data = createSeedDataset();
    this.currentUserId = DEMO_USER_IDS.BUYER_AARAV;
    this.emit();
  }

  // ---- Auth & Users ----

  getCurrentUser(): User {
    return (
      this.data.users.find((u) => u.id === this.currentUserId) ?? this.data.users[0]
    );
  }

  setCurrentUser(userId: string): User {
    const found = this.data.users.find((u) => u.id === userId);
    if (!found) throw new Error('User not found');
    this.currentUserId = found.id;
    this.emit();
    return found;
  }

  signInWithPhone(phone: string): { user: User; isNewQualificationNeeded: boolean } {
    const normalized = phone.trim().startsWith('+') ? phone.trim() : `+91${phone.trim()}`;
    let user = this.data.users.find((u) => u.phone === normalized);
    if (!user) {
      user = {
        id: uid('user'),
        phone: normalized,
        full_name: '',
        role: 'buyer',
        city: 'Bengaluru',
        budget_min: null,
        budget_max: null,
        purchase_timeline: null,
        qualification_status: 'pending',
        created_at: new Date().toISOString(),
      };
      this.data.users = [...this.data.users, user];
    }
    this.currentUserId = user.id;
    this.emit();
    return {
      user,
      isNewQualificationNeeded: !user.full_name || !user.purchase_timeline || !user.budget_max,
    };
  }

  updateBuyerQualification(
    userId: string,
    input: {
      full_name: string;
      city: string;
      budget_min: number;
      budget_max: number;
      purchase_timeline: PurchaseTimeline;
    }
  ): User {
    const idx = this.data.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    const updated: User = {
      ...this.data.users[idx],
      ...input,
      qualification_status:
        this.data.users[idx].qualification_status === 'rejected'
          ? 'pending'
          : this.data.users[idx].qualification_status,
    };
    this.data.users = this.data.users.map((u, i) => (i === idx ? updated : u));
    this.emit();
    return updated;
  }

  getUsers(): User[] {
    return this.data.users;
  }

  // ---- Catalog & Groups ----

  getCars(): Car[] {
    return this.data.cars;
  }

  getVariants(): Variant[] {
    return this.data.variants;
  }

  getGroupsWithDetails(): GroupWithDetails[] {
    const carsById = Object.fromEntries(this.data.cars.map((c) => [c.id, c]));
    const variantsById = Object.fromEntries(this.data.variants.map((v) => [v.id, v]));

    return this.data.groups
      .map((group) => {
        const variant = variantsById[group.variant_id];
        const car = variant ? carsById[variant.car_id] : undefined;
        if (!variant || !car) return null;
        const activeQuotes = this.data.quotations.filter(
          (q) => q.group_id === group.id && q.status === 'active'
        );
        const bestPrice =
          activeQuotes.length > 0
            ? Math.min(...activeQuotes.map((q) => q.on_road_price))
            : null;
        return {
          ...group,
          car,
          variant,
          active_quotes_count: activeQuotes.length,
          best_on_road_price: bestPrice,
        };
      })
      .filter((g): g is GroupWithDetails => g !== null);
  }

  getGroupById(groupId: string): GroupWithDetails | undefined {
    return this.getGroupsWithDetails().find((g) => g.id === groupId);
  }

  getUserMembership(groupId: string, userId: string) {
    return this.data.groupMembers.find(
      (gm) => gm.group_id === groupId && gm.user_id === userId
    );
  }

  getUserActiveGroupIds(userId: string): string[] {
    return this.data.groupMembers
      .filter((gm) => gm.user_id === userId && gm.status === 'active')
      .map((gm) => gm.group_id);
  }

  // ---- Buyer Actions ----

  joinGroup(groupId: string, userId: string): Group {
    const group = this.data.groups.find((g) => g.id === groupId);
    const user = this.data.users.find((u) => u.id === userId);
    if (!group || !user) throw new Error('Group or user not found');

    const existing = this.getUserMembership(groupId, userId);
    const check = canJoinGroup(group, user, existing);
    if (!check.allowed) throw new Error(check.reason);

    if (existing) {
      this.data.groupMembers = this.data.groupMembers.map((gm) =>
        gm.id === existing.id
          ? { ...gm, status: 'active', joined_at: new Date().toISOString(), left_at: null }
          : gm
      );
    } else {
      this.data.groupMembers = [
        ...this.data.groupMembers,
        {
          id: uid('gm'),
          group_id: groupId,
          user_id: userId,
          status: 'active',
          joined_at: new Date().toISOString(),
          left_at: null,
        },
      ];
    }

    const nextCount = group.current_members + 1;
    const hitTarget = nextCount >= group.min_members;
    const updatedGroup: Group = {
      ...group,
      current_members: nextCount,
      status: hitTarget ? 'offer_phase' : group.status,
      offer_deadline: hitTarget
        ? group.offer_deadline ??
          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        : group.offer_deadline,
    };

    this.data.groups = this.data.groups.map((g) => (g.id === groupId ? updatedGroup : g));

    if (hitTarget) {
      const memberIds = this.data.groupMembers
        .filter((gm) => gm.group_id === groupId && gm.status === 'active')
        .map((gm) => gm.user_id);

      const newNotifications: AppNotification[] = memberIds.map((uidTarget) => ({
        id: uid('notif'),
        user_id: uidTarget,
        type: 'offer_phase_open',
        title: 'Offer Phase Open!',
        body: `${updatedGroup.title} reached ${nextCount} buyers. Dealerships can now submit quotations.`,
        metadata: { group_id: groupId },
        is_read: false,
        created_at: new Date().toISOString(),
      }));
      this.data.notifications = [...newNotifications, ...this.data.notifications];
    } else {
      this.data.notifications = [
        {
          id: uid('notif'),
          user_id: userId,
          type: 'milestone',
          title: 'Joined Group',
          body: `You joined ${updatedGroup.title} (${nextCount}/${updatedGroup.target_members} buyers).`,
          metadata: { group_id: groupId },
          is_read: false,
          created_at: new Date().toISOString(),
        },
        ...this.data.notifications,
      ];
    }

    this.emit();
    return updatedGroup;
  }

  leaveGroup(groupId: string, userId: string): Group {
    const group = this.data.groups.find((g) => g.id === groupId);
    if (!group) throw new Error('Group not found');
    const existing = this.getUserMembership(groupId, userId);
    const check = canLeaveGroup(group, existing);
    if (!check.allowed || !existing) throw new Error(check.reason);

    this.data.groupMembers = this.data.groupMembers.map((gm) =>
      gm.id === existing.id
        ? { ...gm, status: 'left', left_at: new Date().toISOString() }
        : gm
    );

    const updatedGroup: Group = {
      ...group,
      current_members: Math.max(0, group.current_members - 1),
    };
    this.data.groups = this.data.groups.map((g) => (g.id === groupId ? updatedGroup : g));
    this.emit();
    return updatedGroup;
  }

  getRankedQuotationsForGroup(groupId: string): RankedQuotation[] {
    const dealersById = Object.fromEntries(this.data.dealers.map((d) => [d.id, d]));
    const groupQuotes = this.data.quotations.filter((q) => q.group_id === groupId);
    return rankQuotations(groupQuotes, dealersById);
  }

  getBuyerSelection(groupId: string, buyerId: string): Selection | undefined {
    return this.data.selections.find(
      (s) => s.group_id === groupId && s.buyer_id === buyerId && s.status !== 'cancelled'
    );
  }

  selectOffer(groupId: string, quotationId: string, buyerId: string): Selection {
    const group = this.data.groups.find((g) => g.id === groupId);
    const quote = this.data.quotations.find((q) => q.id === quotationId);
    if (!group || !quote) throw new Error('Group or quotation not found');

    const membership = this.getUserMembership(groupId, buyerId);
    const check = canSelectOffer(group, membership, quote);
    if (!check.allowed) throw new Error(check.reason);

    const existing = this.getBuyerSelection(groupId, buyerId);
    const code =
      existing?.connection_code ??
      `GD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const selection: Selection = existing
      ? {
          ...existing,
          quotation_id: quotationId,
          dealer_id: quote.dealer_id,
          selected_at: new Date().toISOString(),
        }
      : {
          id: uid('sel'),
          group_id: groupId,
          quotation_id: quotationId,
          buyer_id: buyerId,
          dealer_id: quote.dealer_id,
          connection_code: code,
          status: 'selected',
          selected_at: new Date().toISOString(),
        };

    this.data.selections = existing
      ? this.data.selections.map((s) => (s.id === existing.id ? selection : s))
      : [...this.data.selections, selection];

    const dealer = this.data.dealers.find((d) => d.id === quote.dealer_id);
    this.data.notifications = [
      {
        id: uid('notif'),
        user_id: buyerId,
        type: 'selection_confirmed',
        title: 'Dealership Connected!',
        body: `Present code ${selection.connection_code} at ${dealer?.dealership_name ?? 'your dealer'} to complete purchase.`,
        metadata: { group_id: groupId, selection_id: selection.id },
        is_read: false,
        created_at: new Date().toISOString(),
      },
      ...this.data.notifications,
    ];

    this.emit();
    return selection;
  }

  // ---- Notifications ----

  getNotificationsForUser(userId: string): AppNotification[] {
    return this.data.notifications
      .filter((n) => n.user_id === userId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }

  markNotificationRead(notificationId: string): void {
    this.data.notifications = this.data.notifications.map((n) =>
      n.id === notificationId ? { ...n, is_read: true } : n
    );
    this.emit();
  }

  markAllNotificationsRead(userId: string): void {
    this.data.notifications = this.data.notifications.map((n) =>
      n.user_id === userId ? { ...n, is_read: true } : n
    );
    this.emit();
  }

  // ---- Dealer Actions ----

  getDealers(): Dealer[] {
    return this.data.dealers;
  }

  getDealerByUserId(userId: string): Dealer | undefined {
    return this.data.dealers.find((d) => d.user_id === userId);
  }

  submitDealerOnboarding(
    userId: string,
    input: {
      dealership_name: string;
      brand: string;
      city: string;
      address: string;
      contact_phone: string;
      gst_number?: string;
      agreement_accepted: true;
    }
  ): Dealer {
    const existing = this.getDealerByUserId(userId);
    if (existing) {
      const updated: Dealer = {
        ...existing,
        ...input,
        gst_number: input.gst_number ?? null,
      };
      this.data.dealers = this.data.dealers.map((d) =>
        d.id === existing.id ? updated : d
      );
      this.emit();
      return updated;
    }
    const created: Dealer = {
      id: uid('dealer'),
      user_id: userId,
      dealership_name: input.dealership_name,
      brand: input.brand,
      city: input.city,
      address: input.address,
      contact_phone: input.contact_phone,
      gst_number: input.gst_number ?? null,
      agreement_accepted: input.agreement_accepted,
      referral_fee_type: 'flat',
      referral_fee_value: 15000,
      verification_status: 'pending',
      verified_at: null,
      created_at: new Date().toISOString(),
    };
    this.data.dealers = [...this.data.dealers, created];
    this.emit();
    return created;
  }

  getGroupsForDealer(dealerId: string): GroupWithDetails[] {
    const dealer = this.data.dealers.find((d) => d.id === dealerId);
    if (!dealer) return [];
    return this.getGroupsWithDetails().filter(
      (g) =>
        g.car.brand.toLowerCase() === dealer.brand.toLowerCase() &&
        g.city.toLowerCase() === dealer.city.toLowerCase()
    );
  }

  getDealerActiveQuotation(groupId: string, dealerId: string): Quotation | undefined {
    return this.data.quotations.find(
      (q) => q.group_id === groupId && q.dealer_id === dealerId && q.status === 'active'
    );
  }

  upsertDealerQuotation(
    groupId: string,
    dealerId: string,
    input: {
      ex_showroom_price: number;
      insurance_amount: number;
      registration_amount: number;
      discount_amount: number;
      notes: string;
      valid_days: number;
    }
  ): Quotation {
    const groupDetail = this.getGroupById(groupId);
    const dealer = this.data.dealers.find((d) => d.id === dealerId);
    if (!groupDetail || !dealer) throw new Error('Group or dealer not found');

    const existing = this.getDealerActiveQuotation(groupId, dealerId);
    const check = canSubmitOrEditQuotation(groupDetail, groupDetail.car, dealer, existing);
    if (!check.allowed) throw new Error(check.reason);

    const onRoadPrice = calculateOnRoadPrice(input);
    const validUntil = new Date(
      Date.now() + input.valid_days * 24 * 60 * 60 * 1000
    ).toISOString();
    const nowIso = new Date().toISOString();

    const quote: Quotation = existing
      ? {
          ...existing,
          ex_showroom_price: input.ex_showroom_price,
          insurance_amount: input.insurance_amount,
          registration_amount: input.registration_amount,
          discount_amount: input.discount_amount,
          on_road_price: onRoadPrice,
          notes: input.notes,
          valid_until: validUntil,
          updated_at: nowIso,
        }
      : {
          id: uid('quote'),
          group_id: groupId,
          dealer_id: dealerId,
          ex_showroom_price: input.ex_showroom_price,
          insurance_amount: input.insurance_amount,
          registration_amount: input.registration_amount,
          discount_amount: input.discount_amount,
          on_road_price: onRoadPrice,
          notes: input.notes,
          valid_until: validUntil,
          status: 'active',
          created_at: nowIso,
          updated_at: nowIso,
        };

    this.data.quotations = existing
      ? this.data.quotations.map((q) => (q.id === existing.id ? quote : q))
      : [...this.data.quotations, quote];

    const memberIds = this.data.groupMembers
      .filter((gm) => gm.group_id === groupId && gm.status === 'active')
      .map((gm) => gm.user_id);

    const newNotifications: AppNotification[] = memberIds.map((uidTarget) => ({
      id: uid('notif'),
      user_id: uidTarget,
      type: 'new_offer',
      title: existing ? 'Updated Dealer Quotation' : 'New Dealer Quotation',
      body: `${dealer.dealership_name} quoted ₹${onRoadPrice.toLocaleString('en-IN')} on-road for ${groupDetail.title}.`,
      metadata: { group_id: groupId, quotation_id: quote.id },
      is_read: false,
      created_at: nowIso,
    }));
    this.data.notifications = [...newNotifications, ...this.data.notifications];

    this.emit();
    return quote;
  }

  getDealerSelections(dealerId: string) {
    const usersById = Object.fromEntries(this.data.users.map((u) => [u.id, u]));
    const quotesById = Object.fromEntries(this.data.quotations.map((q) => [q.id, q]));
    const groupsById = Object.fromEntries(
      this.getGroupsWithDetails().map((g) => [g.id, g])
    );
    const salesBySelectionId = Object.fromEntries(
      this.data.sales.map((s) => [s.selection_id, s])
    );

    return this.data.selections
      .filter((s) => s.dealer_id === dealerId)
      .map((selection) => ({
        selection,
        buyer: usersById[selection.buyer_id],
        quotation: quotesById[selection.quotation_id],
        group: groupsById[selection.group_id],
        sale: salesBySelectionId[selection.id] ?? null,
      }));
  }

  markSaleCompleted(
    selectionId: string,
    dealerId: string,
    bookingReference: string,
    finalSalePrice: number
  ): Sale {
    const selection = this.data.selections.find((s) => s.id === selectionId);
    const dealer = this.data.dealers.find((d) => d.id === dealerId);
    if (!selection || !dealer) throw new Error('Selection or dealer not found');
    if (selection.dealer_id !== dealerId) {
      throw new Error('Only the selected dealership can confirm this sale');
    }
    if (dealer.verification_status !== 'approved') {
      throw new Error('Dealer must be approved');
    }

    const existingSale = this.data.sales.find((s) => s.selection_id === selectionId);
    if (existingSale?.status === 'completed') {
      return existingSale;
    }

    const nowIso = new Date().toISOString();
    const sale: Sale = {
      id: existingSale?.id ?? uid('sale'),
      selection_id: selectionId,
      group_id: selection.group_id,
      dealer_id: dealerId,
      buyer_id: selection.buyer_id,
      final_sale_price: finalSalePrice,
      booking_reference: bookingReference.trim() || `INV-${Date.now().toString().slice(-5)}`,
      status: 'completed',
      confirmed_by_dealer_at: nowIso,
      created_at: existingSale?.created_at ?? nowIso,
    };

    this.data.sales = existingSale
      ? this.data.sales.map((s) => (s.id === existingSale.id ? sale : s))
      : [...this.data.sales, sale];

    // Update selection status
    this.data.selections = this.data.selections.map((s) =>
      s.id === selectionId ? { ...s, status: 'contacted' } : s
    );

    // Referral fee applies ONLY on dealer-confirmed completed purchases
    const feeAmount = calculateReferralFee(dealer, finalSalePrice);
    if (!this.data.referralFees.some((f) => f.sale_id === sale.id)) {
      this.data.referralFees = [
        ...this.data.referralFees,
        {
          id: uid('rf'),
          sale_id: sale.id,
          dealer_id: dealerId,
          fee_amount: feeAmount,
          status: 'owed',
          due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          paid_at: null,
          created_at: nowIso,
        },
      ];
    }

    this.data.notifications = [
      {
        id: uid('notif'),
        user_id: selection.buyer_id,
        type: 'sale_completed',
        title: 'Purchase Confirmed!',
        body: `${dealer.dealership_name} confirmed your purchase (Ref: ${sale.booking_reference}).`,
        metadata: { sale_id: sale.id, group_id: selection.group_id },
        is_read: false,
        created_at: nowIso,
      },
      ...this.data.notifications,
    ];

    this.emit();
    return sale;
  }

  // ---- Admin Actions ----

  setDealerVerification(dealerId: string, status: VerificationStatus): Dealer {
    const idx = this.data.dealers.findIndex((d) => d.id === dealerId);
    if (idx === -1) throw new Error('Dealer not found');
    const updated: Dealer = {
      ...this.data.dealers[idx],
      verification_status: status,
      verified_at: status === 'approved' ? new Date().toISOString() : null,
    };
    this.data.dealers = this.data.dealers.map((d, i) => (i === idx ? updated : d));
    this.emit();
    return updated;
  }

  setBuyerQualificationStatus(userId: string, status: QualificationStatus): User {
    const idx = this.data.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    const updated: User = { ...this.data.users[idx], qualification_status: status };
    this.data.users = this.data.users.map((u, i) => (i === idx ? updated : u));
    this.emit();
    return updated;
  }

  createCar(input: {
    brand: string;
    model: string;
    body_type: Car['body_type'];
    fuel_types: string[];
    image_url?: string;
    description: string;
  }): Car {
    const car: Car = {
      id: uid('car'),
      brand: input.brand,
      model: input.model,
      body_type: input.body_type,
      fuel_types: input.fuel_types,
      image_url:
        input.image_url ||
        'https://images.unsplash.com/photo-1549317661-bd82d8ce0db2?w=900&q=80',
      description: input.description,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    this.data.cars = [...this.data.cars, car];
    this.emit();
    return car;
  }

  createVariant(input: {
    car_id: string;
    name: string;
    fuel_type: string;
    transmission: string;
    base_ex_showroom: number;
  }): Variant {
    const variant: Variant = {
      id: uid('var'),
      car_id: input.car_id,
      name: input.name,
      fuel_type: input.fuel_type,
      transmission: input.transmission,
      base_ex_showroom: input.base_ex_showroom,
      specs: {},
      is_active: true,
      created_at: new Date().toISOString(),
    };
    this.data.variants = [...this.data.variants, variant];
    this.emit();
    return variant;
  }

  createGroup(input: {
    variant_id: string;
    city: string;
    title: string;
    target_members: number;
    min_members: number;
    join_days: number;
  }): Group {
    const group: Group = {
      id: uid('grp'),
      variant_id: input.variant_id,
      city: input.city,
      title: input.title,
      target_members: input.target_members,
      min_members: input.min_members,
      current_members: 0,
      status: 'forming',
      join_deadline: new Date(
        Date.now() + input.join_days * 24 * 60 * 60 * 1000
      ).toISOString(),
      offer_deadline: null,
      created_by: this.currentUserId,
      created_at: new Date().toISOString(),
    };
    this.data.groups = [group, ...this.data.groups];
    this.emit();
    return group;
  }

  transitionGroupStatus(groupId: string, newStatus: GroupStatus): Group {
    const group = this.data.groups.find((g) => g.id === groupId);
    if (!group) throw new Error('Group not found');
    const updated: Group = {
      ...group,
      status: newStatus,
      offer_deadline:
        newStatus === 'offer_phase' && !group.offer_deadline
          ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          : group.offer_deadline,
    };
    this.data.groups = this.data.groups.map((g) => (g.id === groupId ? updated : g));

    if (newStatus === 'offer_phase') {
      const memberIds = this.data.groupMembers
        .filter((gm) => gm.group_id === groupId && gm.status === 'active')
        .map((gm) => gm.user_id);
      const alerts: AppNotification[] = memberIds.map((uidTarget) => ({
        id: uid('notif'),
        user_id: uidTarget,
        type: 'offer_phase_open',
        title: 'Offer Phase Opened',
        body: `${updated.title} is now open for dealership quotations!`,
        metadata: { group_id: groupId },
        is_read: false,
        created_at: new Date().toISOString(),
      }));
      this.data.notifications = [...alerts, ...this.data.notifications];
    }

    this.emit();
    return updated;
  }

  getSalesWithDetails() {
    const dealersById = Object.fromEntries(this.data.dealers.map((d) => [d.id, d]));
    const usersById = Object.fromEntries(this.data.users.map((u) => [u.id, u]));
    const groupsById = Object.fromEntries(this.data.groups.map((g) => [g.id, g]));
    const feesBySaleId = Object.fromEntries(
      this.data.referralFees.map((f) => [f.sale_id, f])
    );

    return this.data.sales.map((sale) => ({
      sale,
      dealer: dealersById[sale.dealer_id],
      buyer: usersById[sale.buyer_id],
      group: groupsById[sale.group_id],
      referralFee: feesBySaleId[sale.id] ?? null,
    }));
  }

  getAllQuotationsWithDetails() {
    const dealersById = Object.fromEntries(this.data.dealers.map((d) => [d.id, d]));
    const groupsById = Object.fromEntries(
      this.getGroupsWithDetails().map((g) => [g.id, g])
    );
    return this.data.quotations.map((q) => ({
      quotation: q,
      dealer: dealersById[q.dealer_id],
      group: groupsById[q.group_id],
    }));
  }

  updateReferralFeeStatus(feeId: string, status: ReferralFeeStatus): void {
    this.data.referralFees = this.data.referralFees.map((f) =>
      f.id === feeId
        ? {
            ...f,
            status,
            paid_at: status === 'paid' ? new Date().toISOString() : f.paid_at,
          }
        : f
    );
    this.emit();
  }

  getAnalytics(): PlatformAnalytics {
    return computeAnalytics({
      groups: this.data.groups,
      quotations: this.data.quotations,
      groupMembers: this.data.groupMembers,
      selections: this.data.selections,
      sales: this.data.sales,
      referralFees: this.data.referralFees,
    });
  }
}
