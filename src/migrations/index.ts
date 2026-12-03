import * as migration_20261203_000839_initial from './20261203_000839_initial';
import * as migration_20261203_143735_blob_object_key from './20261203_143735_blob_object_key';

export const migrations = [
  {
    up: migration_20261203_000839_initial.up,
    down: migration_20261203_000839_initial.down,
    name: '20261203_000839_initial',
  },
  {
    up: migration_20261203_143735_blob_object_key.up,
    down: migration_20261203_143735_blob_object_key.down,
    name: '20261203_143735_blob_object_key'
  },
];
