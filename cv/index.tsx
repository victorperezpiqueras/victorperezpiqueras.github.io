import ReactDOM from "react-dom/client";
import rawData from "../src/assets/data.json";
import type { PortfolioData } from "../src/models/PortfolioData";
import { Cv } from "./Cv";
import "@fontsource/libre-franklin/700.css";
import "@fontsource/rokkitt/400.css";
import "@fontsource/rokkitt/700.css";
import "./cv.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Cv data={rawData as PortfolioData} />,
);
