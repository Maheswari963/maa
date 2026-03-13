import json
from pymongo import MongoClient

# paste your MongoDB Atlas connection string here
MONGO_URI ="mongodb+srv://mahe:mahe@cluster0.h0bjhjt.mongodb.net/?appName=Cluster0"

client = MongoClient(MONGO_URI)

db = client["gyaanika"]

def upload(collection_name, file_path):
    with open(file_path) as f:
        data = json.load(f)

    collection = db[collection_name]

    collection.delete_many({})
    collection.insert_many(data)

    print(f"{collection_name} uploaded successfully")


upload("courses","../data/courses.json")
upload("careers","../data/careers.json")
upload("colleges","../data/colleges.json")
