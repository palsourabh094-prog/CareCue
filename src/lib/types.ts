export type GiverRelationship =
  | "Partner / spouse"
  | "Close friend"
  | "Parent"
  | "Son / daughter"
  | "Sibling"
  | "Colleague"
  | "Extended family"
  | "Other";

export type GiverContext = {
  relationship?: GiverRelationship;
  occasion?: string;
  budget?: string;
  emotionalIntent?: string[];
  age?: string;
  personality?: string[];
  interests?: string;
  vibe?: string;
  lastGift?: string;
  /** JSON or text snapshot from a receiver's public profile when giver opens their link */
  receiverSnapshot?: string;
  // Custom free-text additions per chip section
  customRelationship?: string;
  customOccasion?: string;
  customBudget?: string;
  customEmotionalIntent?: string;
  customPersonality?: string;
  customVibe?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

/** Real https links to search/category pages on trusted e-commerce sites — not CareCue endorsements */
export type PurchaseLink = {
  label: string;
  url: string;
  /** e.g. Amazon.in, Flipkart */
  source?: string;
  /** One line on how this search relates to the direction */
  hint?: string;
};

/** Concrete purchasable ideas with buy links (search or category URLs — verify on site) */
export type GiftRecommendation = {
  title: string;
  whyItFits: string;
  purchaseUrl: string;
  retailer?: string;
  /** e.g. "~₹800–1,500" — align with user's budget band */
  priceHint?: string;
};

export type GiftBrief = {
  direction: string;
  why: string;
  signals: string[];
  emotionalGoal: string;
  /** 3 curated ideas with rationale + link to buy or find matches */
  giftRecommendations?: GiftRecommendation[];
  /** 2–4 broader store/search links */
  purchaseLinks?: PurchaseLink[];
};

export type ExpressionProfile = {
  headline: string;
  values: string;
  direction: string;
  avoid: string;
  goal: string;
  feeling: string;
};

export type ReceiverForm = {
  values: string[];
  avoid: string[];
  goal: string;
  specificNeed: string;
  firstName: string;
  groupGoal: string;
  groupAmount: string;
  shareMethods: string[];
  skipGroup: boolean;
  // Custom free-text additions per chip section
  customValues?: string;
  customAvoid?: string;
};

export type SavedGiverSession = {
  id: string;
  createdAt: string;
  recipientName?: string;
  occasion?: string;
  brief: GiftBrief;
  context: GiverContext;
};

export type PublicReceiverProfile = {
  username: string;
  firstName: string;
  profile: ExpressionProfile;
  raw: ReceiverForm;
};

export type GiftIdea = {
  title: string;
  why: string;
  priceRange: string;
  category: string;
};
