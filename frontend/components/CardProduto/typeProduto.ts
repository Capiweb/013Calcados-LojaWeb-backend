export type Produto = {
  id: string;
  href: string;
  images: string[];
  title: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  badgeTop?: string;
  badgeBottom?: string[]; // 🔥 array
  discountLabel?: string;
};
