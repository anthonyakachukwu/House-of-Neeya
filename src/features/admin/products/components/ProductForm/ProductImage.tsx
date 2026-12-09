import Input from "@/components/ui/Input";
import { useFormContext } from "react-hook-form";
import type { ProductFormValues } from "../../schema/product.schema";
import UploadInput from "../UploadInput";

const ProductImage = () => {
  const {
    watch,
    setValue,
    register,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  return (
    <>
      <h2 className="uppercase text-[11px] text-primary pb-2 tracking-[0.22em] border-b border-b-foreground/20">
        {" "}
        Image{" "}
      </h2>
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <UploadInput
          key={`${watch("brand")}-${watch("category")}`}   // remounts if the name inputs change
          label="Image *"
          brand={watch("brand")}
          category={watch("category")}
          value={watch("image.src")}
          error={errors.image?.src?.message}
          onUploaded={({ src, publicId }) => {
            setValue("image.src", src, { shouldValidate: true });
            setValue("image.id", publicId);
          }}
        />
        <Input
          type="text"
          label="ALT Text *"
          placeholder="A picture of a leather tote bag."
          className="min-w-70"
          error={errors.image?.alt?.message}
          {...register("image.alt")}
        />
      </div>
    </>
  );
};
export default ProductImage;
