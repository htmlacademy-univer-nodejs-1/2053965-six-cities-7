import chalk from 'chalk';
import 'dotenv/config';
import type { Offer } from '../../shared/types/index.js';
import type { Command } from './command.interface.js';
import {DatabaseClient, getMongoURI, MongoDatabaseClient} from '../../app/database/index.js';
import {OfferModel, OfferService, OfferServiceInterface} from '../../app/modules/offer/index.js';
import {UserModel, UserService, UserServiceInterface} from '../../app/modules/user/index.js';
import {CommentModel} from '../../app/modules/comment/index.js';
import {TsvFileReader, Logger, LoggerService} from '../../shared/libs/index.js';

export class ImportCommand implements Command {
  private databaseClient: DatabaseClient;
  private userService: UserServiceInterface;
  private offerService: OfferServiceInterface;
  private readonly logger: Logger;

  constructor() {
    this.logger = new LoggerService();
    this.databaseClient = new MongoDatabaseClient(this.logger);
    this.userService = new UserService(this.logger, UserModel);
    this.offerService = new OfferService(this.logger, OfferModel, CommentModel, UserModel);
  }

  getName(): string {
    return '--import';
  }

  async execute(...parameters: string[]) {
    const [filename] = parameters;

    if (!filename?.trim() || parameters.length !== 1) {
      console.error(chalk.red('Использование: --import <filepath>'));
      process.exitCode = 1;
      return;
    }

    const {DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME, SALT} = process.env;
    if (!DB_USER?.trim() || !DB_PASSWORD?.trim() || !DB_HOST?.trim() || !DB_PORT?.trim() || !DB_NAME?.trim() || !SALT?.trim()) {
      console.error(chalk.red('Для импорта укажите DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME и SALT'));
      process.exitCode = 1;
      return;
    }

    const port = Number(DB_PORT);
    if (!/^\d+$/.test(DB_PORT.trim()) || port < 1 || port > 65535) {
      console.error(chalk.red('DB_PORT должен быть целым числом от 1 до 65535'));
      process.exitCode = 1;
      return;
    }

    const databaseUri = getMongoURI(DB_USER, DB_PASSWORD, DB_HOST, port, DB_NAME);
    let count = 0;

    try {
      await this.databaseClient.connect(databaseUri);
      const fileReader = new TsvFileReader(filename.trim());

      for await (const offer of fileReader.read()) {
        await this.importOffer(offer, SALT);
        count++;
      }

      console.info(
        chalk.bold.green(`Импортировано предложений: ${count}`)
      );
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Неизвестная ошибка';

      console.error(chalk.red(`Ошибка импорта: ${message}`));
      process.exitCode = 1;
    } finally {
      await this.databaseClient.disconnect();
    }
  }

  private async importOffer(offer: Offer, salt: string): Promise<void> {
    const user = await this.userService.findOrCreate(offer.author, salt);

    await this.offerService.create({
      title: offer.title,
      description: offer.description,
      postDate: offer.postDate,
      city: offer.city,
      previewImage: offer.previewImage,
      photos: offer.photos,
      isPremium: offer.isPremium,
      rating: offer.rating,
      type: offer.type,
      rooms: offer.rooms,
      guests: offer.guests,
      price: offer.price,
      amenities: offer.amenities,
      authorId: user.id,
      coordinates: offer.coordinates,
    });
  }
}

