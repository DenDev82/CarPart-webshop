import { Router } from "express";
import { Part, norm } from "../models/Part.js";
import { model } from "mongoose";

const router = Router()
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const distinctFit = async (match, field) => 
(
    await Part.aggregate([
        {$unwind: '$fits'},
        {$match: match},
        {$group: {_id:'$fits.'+field}},
        {$sort: {_id:1}},
    ])

).map(x=>x._id).filter(Boolean)


router.get('/filters/makes', async (req,res) =>{
    res.json(await distinctFit({}, 'make'))
})
router.get('/filters/models' , async (req,res) =>{
    res.json(await distinctFit({'fits.make':req.query.make}, 'model'))
})
router.get('/filters/engines', async(req,res) =>{
    const {make, model} = req.query
    res.json(await distinctFit({'fits.make':make, 'fits.model':model}, 'engine'))
})
router.get('/parts', async(req,res)=>{
    const {q,make,model,engine,cat} = req.query
    const filter = {};

    const fit = {}
    if (make) fit.make = make
    if (model) fit.model = model
    if (engine) fit.engine = engine
    if (Object.keys(fit).length) filter.fits = {$elemMatch: fit}
    if (cat) filter.category = cat
    if(q) filter.searchKey = new RegExp(escapeRegex(norm(q)));

    const parts = await Part.find(filter).sort({stock:-1, name:1}).limit(60).lean()
    res.json(parts)
})


export default router;