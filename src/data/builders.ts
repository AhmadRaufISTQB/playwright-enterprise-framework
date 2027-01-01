import { faker } from '@faker-js/faker';

export interface NewUser {
  name: string;
  email: string;
  password: string;
}

export interface Shipping {
  fullName: string;
  address: string;
  city: string;
  zip: string;
}

/**
 * Builders create valid data by default and let each test override only what it cares about:
 *   aUser().withEmail('bad').build()
 */
export class UserBuilder {
  private user: NewUser;

  constructor() {
    const first = faker.person.firstName();
    const last = faker.person.lastName();
    this.user = {
      name: `${first} ${last}`,
      // A unique suffix keeps parallel workers from ever colliding.
      email: `qa.${first.toLowerCase().replace(/[^a-z]/g, '')}.${faker.string.alphanumeric(8).toLowerCase()}@lumen.test`,
      password: faker.internet.password({ length: 14, prefix: 'Qa1!' }),
    };
  }

  withName(name: string): this {
    this.user.name = name;
    return this;
  }

  withEmail(email: string): this {
    this.user.email = email;
    return this;
  }

  withPassword(password: string): this {
    this.user.password = password;
    return this;
  }

  build(): NewUser {
    return { ...this.user };
  }
}

export class ShippingBuilder {
  private shipping: Shipping = {
    fullName: faker.person.fullName(),
    address: faker.location.streetAddress(),
    city: faker.location.city(),
    zip: faker.location.zipCode('#####'),
  };

  with(overrides: Partial<Shipping>): this {
    this.shipping = { ...this.shipping, ...overrides };
    return this;
  }

  build(): Shipping {
    return { ...this.shipping };
  }
}

export const aUser = () => new UserBuilder();
export const aShippingAddress = () => new ShippingBuilder();
