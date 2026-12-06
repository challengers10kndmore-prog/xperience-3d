import { useSiteData } from "@/data/DataProvider";
import { usePlayer } from "@/components/media/Player";
import { Hero3DStage } from "@/components/hero/Hero3DStage";
import { HeroFilm, hasHeroFilm } from "@/components/hero/HeroFilm";

export function Hero() {
  const { sectionMedia } = useSiteData();
  const open = usePlayer();
  return hasHeroFilm(sectionMedia) ? <HeroFilm onOpen={open} /> : <Hero3DStage />;
}
