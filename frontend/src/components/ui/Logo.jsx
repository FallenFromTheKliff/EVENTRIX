import EVENTRIX from "../../assets/images/EVENTRIX-Title.webp";
import EVENTRIXNeon from "../../assets/images/EVENTRIX-Title-Neon.webp";

export default function Logo({ neon = false, white = false, className = "" }) {
  return (
    <>
      {!neon && <img src={EVENTRIX} alt="EVENTRIX" className={`${className} ${white ? "" : "light:hidden"}`} />}
      {!white && <img src={EVENTRIXNeon} alt="EVENTRIX" className={`${className} ${neon ? "" : "not-light:hidden"}`} />}
    </>
  )
}