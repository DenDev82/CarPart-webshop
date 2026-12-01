import mongoose, { mongo } from "mongoose";

export const norm = s => String(s??'').toLowerCase().replace(/[\s\-_.\/]/g, '');

const fitSchema = new mongoose.Schema(
    {
        make: String, 
        model: String,
        engine: String
    },
    {_id: false}
);

const partSchema = new mongoose.Schema(
    {
        partNo: { type: String, required: true, unique: true },
        brand: String,
        name: String,
        category: String,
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

partSchema.pre('save', function(){
    this.searchKey = [this.partNo, this.brand, this.name, ...this.oem, ...this.cross].map(norm).join("|")
})

export const Part = mongoose.model('Part', partSchema);