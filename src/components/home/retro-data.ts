// Shared factual content for the retro homepage baseline + variants:
// same three projects, same writing entries, same honest research
// direction, same verified contact links — only presentation differs.
import { getCollection, getEntry } from "astro:content";

export async function getRetroHomeData() {
  const ipt = await getEntry("projects", "ipt-infrastructure-perception-tracking-and-event-analytics");
  const tumtraf = await getEntry("projects", "tumtraf-v2x-infrastructure-3d-visualizer");
  const liftdepth = await getEntry("projects", "liftdepth-risk-road-aware-monocular-bev-occupancy-and-object-risk");

  const projects = [
    {
      entry: ipt,
      title: "Infrastructure perception from cameras and LiDAR",
      blurb:
        "Multi-camera 3D detection, online BEV tracking, box projection, and group-crossing event analysis on TUMTraf-V2X roadside data.",
    },
    {
      entry: tumtraf,
      title: "Making LiDAR–camera geometry visible",
      blurb:
        "Browser viewer for point clouds, camera frustums and projection rays — including a calibration-perturbation debugging mode.",
    },
    {
      entry: liftdepth,
      title: "Metric space from one camera",
      blurb:
        "Monocular metric depth, road-aware BEV occupancy, compact object footprints and risk estimation from KITTI driving video.",
    },
  ].filter((p) => p.entry);

  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );

  const configEntry = await getEntry("site", "config");
  const socials = (configEntry?.data.socials ?? []).filter((s) =>
    ["Email", "GitHub", "LinkedIn"].includes(s.label)
  );

  const lastUpdated = new Date(
    Math.max(...posts.map((p) => +(p.data.updated ?? p.data.date)))
  )
    .toISOString()
    .slice(0, 10);

  return { projects, posts: posts.slice(0, 4), socials, lastUpdated };
}

export const iso = (d: Date) => d.toISOString().slice(0, 10);
