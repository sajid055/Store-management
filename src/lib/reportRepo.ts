import nodemailer from "nodemailer";
import { Parser } from "json2csv";
import PDFDocument from "pdfkit";

type ReportStatus = "Generated" | "Pending";

type ReportRecord = {
  id: string;
  title: string;
  type: string;
  status: ReportStatus;
  createdAt: string;
  data: Record<string, unknown>;
};

const globalForReports = globalThis as typeof globalThis & {
  __reportsStore?: ReportRecord[];
};

const reportsStore = globalForReports.__reportsStore ?? [];
if (!globalForReports.__reportsStore) {
  globalForReports.__reportsStore = reportsStore;
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function findReport(id: string) {
  return reportsStore.find((report) => report.id === id) ?? null;
}

export async function generateReport(type: string) {
  const report: ReportRecord = {
    id: makeId(),
    title: `${type} Report`,
    type,
    status: "Generated",
    createdAt: new Date().toISOString(),
    data: { total: Math.floor(Math.random() * 1000) },
  };

  reportsStore.unshift(report);
  return report;
}

export async function getReports() {
  return [...reportsStore].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function generateCSV(id: string) {
  const report = findReport(id);
  const parser = new Parser();
  return parser.parse(report?.data ?? {});
}

export async function generatePDF(id: string) {
  const report = findReport(id);
  const doc = new PDFDocument();
  const buffers: Uint8Array[] = [];

  doc.on("data", buffers.push.bind(buffers));
  doc.text(`Report: ${report?.title ?? "Unknown"}`);
  doc.text(JSON.stringify(report?.data ?? {}, null, 2));
  doc.end();

  return Buffer.concat(buffers);
}

export async function emailReports() {
  if (!process.env.EMAIL || !process.env.EMAIL_PASS) {
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    to: "admin@example.com",
    subject: "Daily Reports",
    text: "Daily reports attached",
  });
}