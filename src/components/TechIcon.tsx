import {
  ArrowLeftRight,
  Boxes,
  FolderTree,
  Layers,
  PencilRuler,
  Spline,
  Trophy,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import {
  siC,
  siCplusplus,
  siCss,
  siDocker,
  siFastapi,
  siFlutter,
  siGit,
  siGithub,
  siGnubash,
  siHtml5,
  siJavascript,
  siJupyter,
  siLinux,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOnnx,
  siOpencv,
  siPandas,
  siPnpm,
  siPython,
  siPytorch,
  siReact,
  siReactquery,
  siRos,
  siScikitlearn,
  siScipy,
  siTailwindcss,
  siTurborepo,
  siTypescript,
  siUbuntu,
  type SimpleIcon,
} from "simple-icons";

/** Brand logos (simple-icons, CC0) and concept icons (lucide). */
const ICONS: Record<string, SimpleIcon | LucideIcon> = {
  nextjs: siNextdotjs,
  typescript: siTypescript,
  react: siReact,
  c: siC,
  cpp: siCplusplus,
  python: siPython,
  ubuntu: siUbuntu,
  javascript: siJavascript,
  tailwind: siTailwindcss,
  html: siHtml5,
  css: siCss,
  nodejs: siNodedotjs,
  reactquery: siReactquery,
  flutter: siFlutter,
  turborepo: siTurborepo,
  pnpm: siPnpm,
  fastapi: siFastapi,
  docker: siDocker,
  github: siGithub,
  git: siGit,
  pytorch: siPytorch,
  numpy: siNumpy,
  pandas: siPandas,
  sklearn: siScikitlearn,
  opencv: siOpencv,
  scipy: siScipy,
  jupyter: siJupyter,
  onnx: siOnnx,
  ros: siRos,
  bash: siGnubash,
  linux: siLinux,
  threads: Spline,
  ds: Boxes,
  graph: Waypoints,
  problem: PencilRuler,
  cp: Trophy,
  process: Layers,
  ipc: ArrowLeftRight,
  fs: FolderTree,
};

/** One-colour icon in `currentColor`, so it takes the colour around it. */
export default function TechIcon({ name, className }: { name: string; className?: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  if ("path" in icon) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
        <path d={icon.path} />
      </svg>
    );
  }
  const Lucide = icon;
  return <Lucide aria-hidden strokeWidth={1.75} className={className} />;
}
