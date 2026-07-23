import "dotenv/config";
import * as XLSX from "xlsx";
import { prisma } from "../lib/prisma";

const workbook = XLSX.readFile("data/products.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json<{
  denumire: string;
  categorie: string;
  youtube_url: string;
  youtube_found_at: string;
}>(sheet);

async function main() {
  await prisma.videoCandidate.deleteMany();
  await prisma.product.deleteMany();

  for (const row of rows) {
    await prisma.product.create({
      data: {
        name: row.denumire,
        category: row.categorie,
        youtubeUrl: row.youtube_url || null,
        youtube_found_at: row.youtube_found_at
          ? new Date(row.youtube_found_at.replace(" ", "T"))
          : null,
      },
    });
  }
  console.log(`Seeded ${rows.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
