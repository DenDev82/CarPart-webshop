import { callApi } from '../services/catalogApi.js';


const data = await callApi('/manufacturers/list/type-id/1', { typeId: 1});

console.log(JSON.stringify(data, null, 2).slice(0, 1500));