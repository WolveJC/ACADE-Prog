import type { Skill } from "../models/portfolio.models";

export const SKILLS_DATA: Skill[] = [
  {
    name: "Python",
    iconType: "image",
    iconSrc: "/assets/icons/python.png",
    percentage: 54,
    iconColor: "",
  },
  {
    name: "C++",
    iconType: "cpp",
    percentage: 22,
    iconColor: "text-blue-500",
    barColor: "bg-orange-500",
  },
  {
    name: "JavaScript",
    iconType: "js",
    percentage: 10,
    iconColor: "text-yellow-400",
  },
  {
    name: "Java",
    iconType: "image",
    iconSrc: "/assets/icons/java.png",
    percentage: 5,
    iconColor: "",
  },
  {
    name: "HTML5",
    iconType: "html",
    percentage: 5,
    iconColor: "text-orange-500",
  },
  {
    name: "CSS3",
    iconType: "css",
    percentage: 4,
    iconColor: "text-blue-600",
  },
];
