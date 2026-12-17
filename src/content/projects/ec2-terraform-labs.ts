import type { Project } from "@/lib/types";

export const ec2TerraformLabs = {
  slug: "ec2-terraform-labs",
  title: "EC2 Lab Series — From the AWS CLI to Terraform",
  tagline:
    "A highly available web tier built three ways: a single server from the CLI, a scripted multi-AZ fleet, then the same design as Terraform.",
  status: "archived",
  statusNote:
    "Self-directed lab series; each environment was torn down after testing",
  visibility: "public",
  featured: false,
  thumbnail: {
    src: "/projects/ec2-terraform-labs/thumb.webp",
    alt: "The Lab 3 Flask app served over HTTPS.",
    width: 800,
    height: 500,
  },
  order: 8,
  period: { start: "2025-08", end: "2025-08" },
  role: "Sole author · design, build, and step-by-step write-ups",

  summary:
    "A three-part lab series I built and documented to learn EC2 and AWS networking from the ground up. It starts with one NGINX server launched from the AWS CLI, grows into a Flask application in a custom VPC behind an Application Load Balancer with Auto Scaling, and ends with that architecture defined in Terraform: served over HTTPS on a custom domain, with application servers only in private subnets, and a tested recovery from instance failure. Each lab was published as a step-by-step guide with every command, including teardown.",

  problem:
    "Building infrastructure by hand in the console is slow, error-prone, and hard to repeat. The series set out to learn the EC2 and VPC fundamentals properly — instances, subnets, routing, load balancing, and scaling — and then show how the same design becomes repeatable, reviewable, and easy to remove once it is code.",

  solution:
    "Lab 1 creates a key pair, a security group, and an instance from the AWS CLI and serves a static page from NGINX. Lab 2 builds a custom VPC across two Availability Zones with public and private subnets and a NAT gateway, then runs a Flask app from a launch template in an Auto Scaling group in the private subnets, behind an Application Load Balancer, with target-tracking scaling on CPU. Lab 3 rebuilds that design in Terraform and adds HTTPS with a DNS-validated ACM certificate, an HTTP-to-HTTPS redirect, a Route 53 alias record, and a gp3 data volume mounted by the instance's bootstrap script. It ends by terminating a running instance and watching the group replace it.",

  contributions: [
    "Wrote every lab end to end: the AWS CLI commands, the user-data bootstrap scripts, and a Terraform configuration of 28 resources.",
    "Built the network by hand first — VPC, subnets in two Availability Zones, route tables, internet and NAT gateways — before expressing it as code.",
    "Tested failure on purpose: terminated an in-service instance and recorded the Auto Scaling group launching its replacement.",
    "Documented teardown for every lab so each environment, and its cost, could be removed completely.",
  ],

  architecture: {
    title: "EC2 lab series — Lab 3 architecture",
    caption:
      "Lab 3 as defined in Terraform. The load balancer and NAT gateway sit in public subnets across two Availability Zones; the application instances run only in private subnets.",
    lanes: [
      {
        id: "users",
        label: "Users",
        tone: "neutral",
        nodes: [{ id: "visitor", label: "Visitor", detail: "browser" }],
      },
      {
        id: "dns",
        label: "AWS · DNS & TLS",
        tone: "external",
        nodes: [
          { id: "route53", label: "Route 53", detail: "alias record" },
          { id: "acm", label: "ACM certificate", detail: "DNS-validated" },
        ],
      },
      {
        id: "public",
        label: "VPC · public subnets",
        tone: "boundary",
        nodes: [
          {
            id: "alb",
            label: "Load balancer",
            detail: "80 → 443 · TLS 1.2+",
          },
          { id: "nat", label: "NAT gateway", detail: "outbound only" },
        ],
      },
      {
        id: "private",
        label: "VPC · private subnets",
        tone: "boundary",
        nodes: [
          {
            id: "asg",
            label: "Auto Scaling group",
            detail: "2–4 instances · 2 AZs",
          },
          { id: "app", label: "Flask on EC2", detail: "no public IP" },
          { id: "ebs", label: "EBS gp3 volume", detail: "app data" },
        ],
      },
    ],
    edges: [
      { from: "visitor", to: "route53", label: "DNS" },
      { from: "visitor", to: "alb", label: "HTTPS" },
      { from: "route53", to: "alb", label: "alias" },
      { from: "acm", to: "alb" },
      { from: "alb", to: "app", label: "port 5000" },
      { from: "asg", to: "app" },
      { from: "app", to: "ebs" },
      { from: "app", to: "nat", label: "updates" },
    ],
  },

  infrastructure: [
    {
      service: "Amazon VPC",
      purpose:
        "A /16 network with two public and two private /24 subnets across two Availability Zones, separate route tables, an internet gateway, and one NAT gateway for outbound traffic from the private subnets.",
    },
    {
      service: "Application Load Balancer",
      purpose:
        "Internet-facing in both public subnets. The HTTP listener returns a 301 redirect to HTTPS; the HTTPS listener uses an AWS security policy that allows only TLS 1.2 and 1.3, and forwards to a target group on port 5000 with health checks on /.",
    },
    {
      service: "EC2 Auto Scaling",
      purpose:
        "A launch template with Amazon Linux 2023 (AMI looked up from the public SSM parameter) and no public IP; a group of two to four instances across both private subnets, using load-balancer health checks. Lab 2 added target-tracking scaling on CPU.",
    },
    {
      service: "Amazon EBS",
      purpose:
        "A gp3 data volume on each instance, mounted at /mnt/ebs by the bootstrap script, which runs the Flask app as a systemd service.",
    },
    {
      service: "Route 53 + ACM",
      purpose:
        "A DNS-validated certificate for the lab subdomain and an alias record pointing at the load balancer.",
    },
    {
      service: "IAM",
      purpose:
        "An instance profile for AWS Systems Manager, attached through the launch template.",
    },
  ],

  stack: [
    {
      layer: "Compute & network",
      items: [
        "EC2",
        "VPC",
        "Application Load Balancer",
        "Auto Scaling",
        "NAT gateway",
        "EBS",
      ],
    },
    { layer: "DNS & TLS", items: ["Route 53", "ACM"] },
    { layer: "Application", items: ["Python", "Flask", "NGINX", "systemd"] },
    { layer: "Tooling", items: ["Terraform", "AWS CLI", "Bash"] },
  ],

  security: [
    {
      control: "Private application tier",
      implementation:
        "Instances launch only in private subnets with no public IP address; their outbound traffic leaves through the NAT gateway.",
      rationale:
        "Nothing on the internet can reach an instance directly. The load balancer is the only way in.",
    },
    {
      control: "Security-group chaining",
      implementation:
        "The instance security group allows the application port only from the load balancer's security group, not from an IP range.",
      rationale:
        "Access follows the architecture and stays correct as load balancer addresses change.",
    },
    {
      control: "Encryption in transit",
      implementation:
        "Plain HTTP gets a 301 redirect to HTTPS. The HTTPS listener accepts only TLS 1.2 and 1.3 and uses a DNS-validated ACM certificate.",
      rationale:
        "No plaintext traffic between users and the load balancer, and the certificate renews without manual work.",
    },
  ],

  decisions: [
    {
      decision: "Build the same design by CLI first, then in Terraform",
      alternatives: ["Start directly in Terraform", "Build in the console"],
      rationale:
        "The series is deliberately building-block: writing each CLI call exposes every resource and dependency that Terraform later manages for you, so the final lab shows exactly what code adds — repeatability, a reviewable plan, and one-command teardown.",
    },
    {
      decision: "Load-balancer health checks for the Auto Scaling group",
      alternatives: ["EC2 status checks (the default)"],
      rationale:
        "The group replaces an instance when the application stops answering, not only when the virtual machine itself fails.",
      tradeoff:
        "A grace period (300 seconds here) is needed so new instances can boot before they are judged.",
    },
    {
      decision: "Local Terraform state",
      alternatives: ["Remote state in S3 with locking"],
      rationale: "A single-person lab with a short life needs no shared state.",
      tradeoff:
        "Any team or long-lived environment would need remote state and locking.",
    },
  ],

  outcomes: [
    {
      label: "Self-healing verified",
      detail:
        "After an in-service instance was terminated, the group launched a replacement and returned to two healthy instances across two Availability Zones.",
      source: "Lab 3 test output (screenshots below)",
    },
    {
      label: "HTTPS enforced",
      detail:
        "Plain HTTP requests to the lab domain returned 301 Moved Permanently.",
      source: "Browser developer tools (screenshot below)",
    },
  ],

  lessons: [
    "Browsing to the load balancer's own AWS hostname fails certificate validation, because the certificate covers only the custom domain. Users have to arrive through the name the certificate was issued for, which is what the Route 53 alias provides.",
    "One NAT gateway kept the lab's cost down, but it makes outbound access depend on a single Availability Zone. A production design would run one in each zone.",
  ],

  media: {
    screenshots: [
      {
        src: "/projects/ec2-terraform-labs/https-confirmation.webp",
        alt: "Browser at the lab's HTTPS subdomain showing “Hello from Flask on EC2 with ALB, ASG, and EBS! Data: EBS volume mounted!”",
        caption:
          "The Lab 3 app served over HTTPS, reading its message from the mounted EBS volume.",
        width: 774,
        height: 269,
      },
      {
        src: "/projects/ec2-terraform-labs/http-redirect.webp",
        alt: "Browser developer tools showing a GET to the lab domain over HTTP returning 301 Moved Permanently.",
        caption: "HTTP requests are redirected to HTTPS by the load balancer.",
        width: 554,
        height: 159,
      },
      {
        src: "/projects/ec2-terraform-labs/instance-replacing.webp",
        alt: "AWS CLI table of Auto Scaling group instances: one Terminating in us-east-1a and two InService in us-east-1a and us-east-1b.",
        caption:
          "Right after terminating an instance: it drains while its replacement is already in service.",
        width: 505,
        height: 224,
      },
      {
        src: "/projects/ec2-terraform-labs/instance-replaced.webp",
        alt: "AWS CLI table of Auto Scaling group instances: two InService, one in us-east-1a and one in us-east-1b.",
        caption:
          "A few polls later: back to two healthy instances in two zones.",
        width: 480,
        height: 200,
      },
    ],
  },

  competencies: [
    "cloud-architecture",
    "infrastructure-as-code",
    "data-protection",
  ],
} satisfies Project;
