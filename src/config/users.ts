import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and fill in the test users from the assignment.`,
    );
  }
  return value;
}

/** Test users come from the environment — never hard-code credentials in specs. */
export const users = {
  get valid() {
    return {
      username: required('VALID_USERNAME'),
      password: required('VALID_PASSWORD'),
    };
  },
  get locked() {
    return {
      username: required('LOCKED_USERNAME'),
      password: required('LOCKED_PASSWORD'),
    };
  },
};
