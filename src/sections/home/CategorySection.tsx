import SectionLayout from "@/components/layout/SectionLayout";
import CategoryCard from "@/features/product/components/CategoryCard";

interface Category {
  name: string;
  src: string;
  alt: string;
  href: string;
};

const CategorySection = () => {
  const categories: Category[] = [
    {
      name: "Women's Footwear",
      src: "https://res.cloudinary.com/dagamvlju/image/upload/f_auto,q_auto/women-s-day-still-life-with-makeup-jewelry_d6jbwv.jpg",
      alt: "Women's Footwear",
      href: "/shop?category=womens-footwear",
    },
    {
      name: "Men's Footwear",
      src: "https://res.cloudinary.com/dagamvlju/image/upload/f_auto,q_auto/pair-brown-leather-boots_s0jjud.jpg",
      alt: "Men's Footwear",
      href: "/shop?category=mens-footwear",
    },
    {
      name: "Clothing",
      src: "https://res.cloudinary.com/dagamvlju/image/upload/f_auto,q_auto/IMG-20260604-WA0048_m1lp9f",
      alt: "Vintage Shirt",
      href: "/shop?category=clothing",
    },
    {
      name: "Handbags",
      src: "https://res.cloudinary.com/dagamvlju/image/upload/f_auto,q_auto/black-bag-with-scarf_ojmsr2.jpg",
      alt: "Premium Handbag",
      href: "/shop?category=handbags",
    },
  ];
  return (
    <SectionLayout className="flex flex-col items-center bg-white">
      <SectionLayout.Tag>Explore</SectionLayout.Tag>
      <SectionLayout.Heading>Shop by Category</SectionLayout.Heading>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
        {categories.map((category, key) => {
          return (
            <CategoryCard key={key}>
              <CategoryCard.Image
                src={category.src}
                alt={category.alt}
              />
              <CategoryCard.Details>
                <CategoryCard.Name>{category.name}</CategoryCard.Name>
                <CategoryCard.Link href={category.href}>
                  Shop Now →
                </CategoryCard.Link>
              </CategoryCard.Details>
            </CategoryCard>
          );
        })}
      </div>
    </SectionLayout>
  );
};

export default CategorySection;
