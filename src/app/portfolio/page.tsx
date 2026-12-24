import { portfoliosdata } from "@/data/portfoliosData";
import { Suspense } from "react";
import PortfolioList from "@/components/PortfolioList";
import Footer from "@/components/footer";

export default function Portfolios() {
  return (
    <div className=" relative top-32 animate-fade-in">
      <h1 className="relative text-center">Portfolios</h1>

      <Suspense>
        <PortfolioList items={portfoliosdata} />
      </Suspense>

      <div className="relative mt-20 pb-16">
        <Footer />
      </div>
    </div>
  );
}
