import { Editorial } from "@/components/Editorial";
import { getSelection } from "@/lib/catalog";
import "./editorial.css";

export default function Home() {
  return (
    <Editorial
      rack={getSelection([
        "cl-079",
        "cl-028",
        "cl-002",
        "cl-005",
        "cl-061",
        "cl-050",
      ])}
      picks={getSelection(["cl-079", "cl-091", "cl-033", "cl-210"])}
    />
  );
}
