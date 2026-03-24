
export interface TrademarkRisk {
  status: 'safe' | 'warning' | 'danger';
  message: string;
}

export interface SEOOutput {
  title: string;
  focusKeywords: string[];
  suggestedSlug: string;
  shortDescription: string;
  longDescriptionHtml: string;
  facebookPost: string;
  woocommerceTags: string;
  socialHashtags: {
    facebook: string;
    instagram: string;
    pinterest: string;
    tiktok: string;
  };
  trademarkRisk: TrademarkRisk;
}

export interface ProductData {
  image: string | null;
  rawTitle: string;
  optimizedTitle?: string;
  keywords: string;
  csvData?: string;
}

export interface GenerationHistory {
  id: string;
  timestamp: number;
  input: ProductData;
  output: SEOOutput;
}
