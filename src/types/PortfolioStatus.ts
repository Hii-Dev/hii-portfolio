export type PortfolioStatus = "ongoing" | "operating" | "completed" | "paused";

export type PortfolioData = {
  id: string;
  title: string;
  period?: string;
  url?: string;
  githubUrl?: string;
  imageUrl?: string;
  description: string;
  techStackTag?: string[];
  status?: PortfolioStatus;
};
