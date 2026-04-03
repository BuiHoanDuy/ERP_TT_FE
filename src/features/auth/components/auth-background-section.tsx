import Image from "next/image";

export default function AuthRightImage() {
  return (
    <div className="hidden md:flex flex-1 items-center justify-center bg-white relative">
      <Image
        src="/auth/rightSideImage.jpg"
        alt="Leaf background"
        fill
        sizes="(max-width: 768px) 0vw, 50vw"
        priority
        className="max-h-screen rounded-[50px]"
        style={{ minHeight: "100vh", objectFit: "cover" }}
      />
    </div>
  );
}
