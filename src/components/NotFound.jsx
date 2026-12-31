import { Link } from "react-router-dom";
import { useLang } from "../i18n/context";

export default function NotFound() {
  const { lang } = useLang();
  const tamil = lang === "ta";
  return (
    <main data-i18n-managed className="grid min-h-screen place-items-center bg-[#071b17] px-5 py-24 text-center text-[#f4ead4]">
      <section className="w-full max-w-lg rounded-3xl border border-[#e5bb72]/30 bg-[#102b23] p-8">
        <p className="text-sm tracking-widest text-[#e5bb72]">404</p>
        <h1 className="mt-4 font-cinzel text-3xl">{tamil ? "பக்கம் கிடைக்கவில்லை" : "Page not found"}</h1>
        <p className="mt-4 leading-relaxed">{tamil ? "இந்த முகவரியில் பக்கம் இல்லை. முகப்புப் பக்கத்திற்குத் திரும்பவும்." : "This page does not exist. Please return to the home page."}</p>
        <Link to="/" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#e5bb72] px-6 py-3 font-semibold text-[#102b28] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72]">
          {tamil ? "முகப்பிற்குச் செல்" : "Go to home"}
        </Link>
      </section>
    </main>
  );
}
