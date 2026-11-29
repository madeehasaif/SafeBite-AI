import { Leaf } from "lucide-react";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="logo light"><span className="logo-icon"><Leaf size={18} /></span> SafeBite <b>AI</b></div>
        <p>Smart food analysis to help you make informed food decisions and reduce food waste.</p>
        <small>© {new Date().getFullYear()} SafeBite AI · Prototype for demonstration purposes</small>
      </div>
    </footer>
  );
}
