import { Router } from "express";
import { Part } from "../models/Part.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();
router.use(adminAuth)

router.post('/parts', async(req,res)=>{
    const b = req.body;
    if(!b.partNo) return res.status(400).json({error: "partNo is required"});

    const doc = (await Part.findOne({partNo: b.partNo})) || new Part({partNo: b.partNo});
    for (const k of ['brand', 'name', 'category', 'price', 'stock', 'oem', 'cross', 'fits']){
        if(b[k] !== undefined) doc[k] = b[k]
    }
    await doc.save();
    res.json(doc)
});

router.delete('/parts/:id', async (req,res) =>{
    await Part.findOneAndDelete(req.params.id);
    res.json({ok:true})
});

export default router;