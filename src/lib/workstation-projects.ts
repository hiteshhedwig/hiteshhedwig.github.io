import type { CollectionEntry } from "astro:content";

export const WORKSTATION_STATUS_ORDER = [
  "Active",
  "Completed",
  "Open Source",
  "Archived",
] as const;

export type WorkstationTagTone =
  | "indigo"
  | "cyan"
  | "amber"
  | "teal"
  | "rust"
  | "blue"
  | "neutral";

type ProjectEntry = CollectionEntry<"projects">;
type ProjectLink = ProjectEntry["data"]["links"][number];

const statusRank = new Map(
  WORKSTATION_STATUS_ORDER.map((status, index) => [status, index]),
);

const tagToneNames: WorkstationTagTone[] = [
  "indigo",
  "cyan",
  "amber",
  "teal",
  "rust",
  "blue",
  "neutral",
];

const tagToneRules: Array<[RegExp, WorkstationTagTone]> = [
  [/^c\+\+|cmake|cuda/i, "neutral"],
  [/robot|ros/i, "amber"],
  [/autonomous|driving|tracking|traffic/i, "blue"],
  [/sensor fusion|3d perception/i, "rust"],
  [/lidar|point cloud|depth/i, "cyan"],
  [/calibrat/i, "amber"],
  [/projection|geometry|camera/i, "teal"],
  [/vision|deep learning|neural|detection|segmentation/i, "indigo"],
];

export function workstationTagTone(tag: string): WorkstationTagTone {
  const matched = tagToneRules.find(([pattern]) => pattern.test(tag));
  if (matched) return matched[1];

  const hash = Array.from(tag.toLowerCase()).reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  );
  return tagToneNames[hash % tagToneNames.length];
}

export function sortWorkstationProjects(projects: ProjectEntry[]): ProjectEntry[] {
  return [...projects].sort((a, b) => {
    const statusDifference =
      (statusRank.get(a.data.status) ?? WORKSTATION_STATUS_ORDER.length) -
      (statusRank.get(b.data.status) ?? WORKSTATION_STATUS_ORDER.length);
    if (statusDifference !== 0) return statusDifference;
    if (a.data.order !== b.data.order) return a.data.order - b.data.order;

    const yearDifference = Number(b.data.year) - Number(a.data.year);
    if (yearDifference !== 0) return yearDifference;
    return a.data.title.localeCompare(b.data.title);
  });
}

export function workstationRecordId(index: number): string {
  return `W-${String(index + 1).padStart(2, "0")}`;
}

export function isRepositoryLink(link: ProjectLink): boolean {
  if (/^(github|gitlab|repository|repo)$/i.test(link.label.trim())) return true;

  try {
    return /(^|\.)github\.com$|(^|\.)gitlab\.com$|(^|\.)bitbucket\.org$/.test(
      new URL(link.href).hostname,
    );
  } catch {
    return false;
  }
}

export function getWorkstationProjectRecords(projects: ProjectEntry[]) {
  return sortWorkstationProjects(projects).map((entry, index) => {
    const repository = entry.data.links.find(isRepositoryLink);

    return {
      entry,
      id: entry.id,
      registryIndex: index,
      recordId: workstationRecordId(index),
      title: entry.data.title,
      description: entry.data.description,
      status: entry.data.status,
      year: entry.data.year,
      order: entry.data.order,
      tags: entry.data.tags,
      tagItems: entry.data.tags.map((tag) => ({
        label: tag,
        tone: workstationTagTone(tag),
      })),
      images: entry.data.images,
      links: entry.data.links,
      repository,
      demoVideo: entry.data.demoVideo,
      demoPath: entry.data.demoPath,
      projectHref: `/projects/${entry.id}`,
      prototypeHref: `/design-lab/workstation-project/${entry.id}`,
      experienceHref: `/design-lab/workstation-project-experience/${entry.id}`,
      demoHref: entry.data.demoPath ? `/demo/${entry.id}` : undefined,
    };
  });
}

export type WorkstationProjectRecord = ReturnType<
  typeof getWorkstationProjectRecords
>[number];
