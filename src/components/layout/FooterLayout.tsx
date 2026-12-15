"use client"

import Image from "next/image";
import Logo from "@/assets/Logo-Primary-Dark.png";
import Footer from "../ui/Footer";
import { CalendarDaysIcon, Clock, Mail, MapIcon, PhoneCall } from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6"
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";

const FooterLayout = () => {
  const { isAdmin } = useAuthUser();

  return (
    <Footer>
      <Footer.Section className="flex-col lg:flex-row md:justify-between gap-8! mb-12">
        <Footer.StoreInfo>
          <Footer.Logo href="/">
            <Image src={Logo} alt="House of Neeya Logo" height={100} />
          </Footer.Logo>
          <Footer.StoreSlogan>
            Your curated fashion destination for footwear, clothing, and handbags. Style. Delivered.
          </Footer.StoreSlogan>
          <Footer.SocialIcons>
            <Footer.SocialIcon href="https://wa.link/ys1rh3">
              <FaWhatsapp size={16}/>
            </Footer.SocialIcon>
            <Footer.SocialIcon href="https://www.tiktok.com/@houseofneeya">
              <FaTiktok size={16}/>
            </Footer.SocialIcon>
            <Footer.SocialIcon href="https://www.facebook.com/houseofneeya">
              <FaFacebook size={16}/>
            </Footer.SocialIcon>
            <Footer.SocialIcon href="https://www.instagram.com/houseofneeya">
              <FaInstagram size={16}/>
            </Footer.SocialIcon>
          </Footer.SocialIcons>
        </Footer.StoreInfo>
        <Footer.Section className="flex-col md:flex-row flex-1 justify-between">
          <Footer.Section className="flex-col">
            <Footer.SectionTitle>Shop</Footer.SectionTitle>
            <Footer.LinkList>
              <Footer.Link href="/shop?category=womens-footwear">Women&apos;s Footwear</Footer.Link>
              <Footer.Link href="/shop?category=mens-footwear">Men&apos;s Footwear</Footer.Link>
              <Footer.Link href="/shop?category=clothing">Clothing</Footer.Link>
              <Footer.Link href="/shop?category=handbags">Handbags</Footer.Link>
              <Footer.Link href="/shop?q=new">New Arrivals</Footer.Link>
              <Footer.Link href="/shop?q=sale">Sale</Footer.Link>
            </Footer.LinkList>
          </Footer.Section>
          <Footer.Section className="flex-col">
            <Footer.SectionTitle>Info</Footer.SectionTitle>
            <Footer.LinkList>
              <Footer.Link href="/about">About Us</Footer.Link>
              <Footer.Link href="/about#our-story">Our Story</Footer.Link>
              <Footer.Link href="/contact#contact-form">Contact</Footer.Link>
              <Footer.Link href="/contact#faq">FAQ</Footer.Link>
              <Footer.Link href={isAdmin ? "/admin/orders" : "/orders"}>Orders</Footer.Link>
            </Footer.LinkList>
          </Footer.Section>
          <Footer.Section className="flex-col">
            <Footer.SectionTitle>Contact</Footer.SectionTitle>
            <Footer.LinkList>
              <Footer.Link href="mailto:anthoniachiamaka01@gmail.com" blank>
                <Mail size={12}/> anthoniachiamaka01@gmail.com
              </Footer.Link>
              <Footer.Link href="tel:+2349131199267" blank>
                <PhoneCall size={12} /> +234 913 119 9267
              </Footer.Link>
              <Footer.Link href="https://maps.app.goo.gl/Pf3UMYeQTo1AA6JP6" blank>
                <MapIcon size={12} /> Abuja, Nigeria
              </Footer.Link>
              <Footer.Link href="" aria-disabled={true}>
                <CalendarDaysIcon size={12}/> Mon - Sat
              </Footer.Link>
              <Footer.Link href="" aria-disabled={true}>
                <Clock size={12}/> 8am - 8pm WAT
              </Footer.Link>
            </Footer.LinkList>
          </Footer.Section>
        </Footer.Section>
      </Footer.Section>
      <Footer.CopyrightInfo>
        <Footer.Copyright companyName="House of Neeya" />
        <Footer.Credit  companyName="Dev. Naza" href="https://devnaza.netlify.app" />
        <Footer.Tagline>Style • Curated • Delivered</Footer.Tagline>
      </Footer.CopyrightInfo>
    </Footer>
  );
};

export default FooterLayout;
