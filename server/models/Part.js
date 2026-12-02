import mongoose, { mongo } from "mongoose";

export const norm = s => String(s??'').toLowerCase().replace(/[\s\-_.\/]/g, '');

const fitSchema = new mongoose.Schema(
    {
        make: String,
        model: String,
        engine: String,
        // catalog ids, set when the admin picks the car from the lists (the vehicle page uses vehicleId)
        manufacturerId: String,
        modelId: String,
        vehicleId: String,
    },
    {_id: false}
);

const partSchema = new mongoose.Schema(
    {
        partNo: { type: String, required: true, unique: true },
        brand: String,
        name: String,
        category: String, // the shop category tile, e.g. "Kočnice" (Svi dijelovi page)
        group: String, // the vehicle page group, e.g. "kocnice" (see client/src/data/partGroups.js)
        img: String,
        price: {type:Number,default:0},
        stock: {type:Number, default:0},
        oem: [String],
        cross: [String],
        fits: [fitSchema],
        enriched: {type:Boolean, default:false},
        searchKey: String,
    },
    {timestamps:true},
);

partSchema.index({'fits.make':1, 'fits.model':1, 'fits.engine':1});
partSchema.index({searchKey:1})
partSchema.index({'fits.vehicleId':1})

partSchema.pre('save', function(){
    this.searchKey = [this.partNo, this.brand, this.name, ...this.oem, ...this.cross].map(norm).join("|")
})

export const Part = mongoose.model('Part', partSchema);