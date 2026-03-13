const mongoose = require('mongoose');

const MONGO_URI = "mongodb+srv://mahe:mahe@cluster0.h0bjhjt.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGO_URI).then(async () => {
    console.log("Connected");
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("Collections:", collections.map(c => c.name));

    if (collections.some(c => c.name === 'colleges')) {
        const colleges = mongoose.connection.db.collection('colleges');
        const sample = await colleges.findOne({});
        console.log("College Sample (colleges):", sample);
    }

    if (collections.some(c => c.name === 'college')) {
        const colleges = mongoose.connection.db.collection('college');
        const sample = await colleges.findOne({});
        console.log("College Sample (college):", sample);
    }

    process.exit(0);
}).catch(console.error);
