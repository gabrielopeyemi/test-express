import {
  Document, Model, Schema, model
} from 'mongoose';
import { hashSync, genSaltSync, compareSync } from 'bcrypt';

// Interface extending Document for instance methods and fields
export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  createdOn: Date;
  updatedOn: Date;
  encryptPassword(password: string): string;
  validPassword(password: string): boolean;
}

interface IUserModel extends Model<IUser> { }

// Define the schema with the IUser interface
const schema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  createdOn: {
    required: true,
    type: Date
  },
  updatedOn: {
    required: true,
    type: Date,
    default: Date.now
  }
});

// Attach methods with correct `this` context
schema.methods.encryptPassword = function (password: string): string {
  return hashSync(password, genSaltSync(10));
};

schema.methods.validPassword = function (password: string): boolean {
  return compareSync(password, this.password);
};

export const User: IUserModel = model<IUser, IUserModel>('User', schema);
