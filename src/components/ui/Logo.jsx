import logo from "../../assets/Logo-mark.png";

const SIZES = {
  sm: "h-8 w-auto",
  md: "h-12 w-auto",
  lg: "h-16 w-auto",
  xl: "h-24 w-auto",
};

export default function Logo({ size = "md", className = "" }) {
  return (
    <img
      src={logo}
      alt="Lemora Vanam logo"
      className={`object-contain ${SIZES[size]} ${className}`}
    />
  );
}