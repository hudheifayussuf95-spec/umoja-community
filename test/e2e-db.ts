import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export interface E2eDatabase {
  uri: string;
  stop: () => Promise<void>;
}

async function dropDatabase(uri: string) {
  const conn = await mongoose.createConnection(uri).asPromise();
  await conn.dropDatabase();
  await conn.close();
}

export async function startE2eDatabase(dbName: string): Promise<E2eDatabase> {
  const externalBase = process.env.TEST_MONGODB_URI;
  if (externalBase) {
    const uri = `${externalBase.replace(/\/$/, '')}/${dbName}`;
    await dropDatabase(uri);
    return {
      uri,
      stop: async () => {
        await dropDatabase(uri);
      },
    };
  }

  const mongod = await MongoMemoryServer.create();
  return {
    uri: mongod.getUri(),
    stop: async () => {
      await mongod.stop();
    },
  };
}
