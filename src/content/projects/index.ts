import type { Project } from "@/lib/types";
import { agSaas } from "./ag-saas";
import { churchwellReunion } from "./churchwell-reunion";
import { ec2TerraformLabs } from "./ec2-terraform-labs";
import { fitreppro } from "./fitreppro";
import { palafoxCleaning } from "./palafox-cleaning";
import { serverlessEventBooking } from "./serverless-event-booking";
import { theReadyRoom } from "./the-ready-room";
import { webpresa } from "./webpresa";
import { wingmanHomeCare } from "./wingman-home-care";

/**
 * Every project, in any order — display order comes from each project's `order`.
 * To add a project: create a file in this folder, export it, and list it here.
 */
export const projects: Project[] = [
  palafoxCleaning,
  webpresa,
  fitreppro,
  theReadyRoom,
  wingmanHomeCare,
  agSaas,
  churchwellReunion,
  ec2TerraformLabs,
  serverlessEventBooking,
];
