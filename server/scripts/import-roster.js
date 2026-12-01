import fs from "fs";
import mongoose from "mongoose";
import { parse } from "csv-parse/sync";
import { config } from "../config.js";
import { Part } from "../models/Part.js";

const file = process.argv[2];
if(!file){
    console.error('Use npm import -- ../data/roster.csv')
    process.exit(1)
}

await mongoose.connect(config.mongoUri)

const rows = parse(fs.readFileSync(file), {
    columns:true,
    skip_empty_lines:true,
    trim:true,
    bom:true
})

const list = s => (s||'').split(';').map(x=>x.trim()).filter(Boolean)

let count = 0;
for(const r of rows){
    if(!r.partNo) continue;
    const doc = (await Part.findOne({partNo: r.partNo})) || new Part({partNo: r.partNo});

    doc.brand = r.brand
    doc.name = r.name
    doc.category = r.category
    doc.price = Number(r.price) || 0
    doc.stock = Number(r.stock) || 0
    if(r.oem) doc.oem = list(r.oem)
    if(r.cross) doc.cross = list(r.cross)

    if(r.fits){
        doc.fits = list(r.fits).map(x=>{
            const [make,model,engine] = x.split('|').map(s=>s.trim());
            return {make,model,engine};
        });
        doc.enriched = true;
    }

    await doc.save();
    count++;
}

console.log("Importovano "+count +" dijelova");
await mongoose.disconnect()