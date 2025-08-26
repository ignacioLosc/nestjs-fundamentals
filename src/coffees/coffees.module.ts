import { Injectable, Module } from '@nestjs/common';
import { CoffeesController } from './coffees.controller';
import { CoffeesService } from './coffees.service';
import { Coffee } from './entities/coffee.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Flavor } from './entities/flavor.entity';
import { Event } from 'src/events/entities/event.entity';
import { COFFEE_BRANDS, COFFEE_BRANDS_FACTORY } from './coffees.constants';
import { ConfigModule } from '@nestjs/config';
import coffeesConfig from './confing/coffees.config';

class ConfigService {}
class DevelopmentConfigService extends ConfigService {}
class ProductionConfigService extends ConfigService {}

// By default the scope of providers is singleton.
// So only one instance will be created and shared across the application.
// It is possible to change the scope to request or transient.
// Where transient scope means a new instance is created each time it is injected.
// And request scope means a new instance is created per request.

// These settings bubble up the module tree.
// Which means that if the service has request scope
// Then the controller will also have request scope.
@Injectable()
export class CoffeeBrandsFactory {
  async create() {
    // This could fetch from a database or an external service
    return Promise.resolve(['starbucks', 'dunkin']);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Coffee, Flavor, Event]), ConfigModule],
  controllers: [CoffeesController],
  providers: [
    CoffeesService,
    CoffeeBrandsFactory, // Added CoffeeBrandsFactory to providers
    { provide: COFFEE_BRANDS, useValue: ['buddy brew', 'nescafe'] },
    {
      provide: COFFEE_BRANDS_FACTORY,
      useFactory: async (brandsFactory: CoffeeBrandsFactory) =>
        await brandsFactory.create(),
      inject: [CoffeeBrandsFactory],
    },
    {
      provide: ConfigService,
      useClass:
        process.env.NODE_ENV === 'development'
          ? DevelopmentConfigService
          : ProductionConfigService,
    },
    {
      provide: 'CONFIGURATION(coffees)', // Added provider for CONFIGURATION(coffees)
      useValue: {}, // Replace with actual configuration object or factory
    },
  ],
  exports: [CoffeesService],
})
export class CoffeesModule {}
