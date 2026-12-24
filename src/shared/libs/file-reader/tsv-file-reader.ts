import {createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {isAmenity, isCity, isOfferType, isUserType} from '../../types/index.js';
import type {Amenity, City, Offer, OfferType, UserType,} from '../../types/index.js';
import type {FileReaderInterface} from './file-reader.interface.js';

const TSV_FIELD_COUNT = 22;

export class TsvFileReader implements FileReaderInterface<Offer> {
  public constructor(private readonly filename: string) {
  }

  public async *read(): AsyncGenerator<Offer> {
    const readStream = createReadStream(this.filename, {encoding: 'utf8'});

    const lineReader = createInterface({
      input: readStream,
      crlfDelay: Infinity,
    });

    try {
      for await (const line of lineReader) {
        if (line.trim().length === 0) {
          continue;
        }

        yield TsvFileReader.parseOffer(line.split('\t'));
      }
    } finally {
      lineReader.close();
      readStream.destroy();
    }
  }

  private static parseOffer(lines: string[]): Offer {
    if (lines.length !== TSV_FIELD_COUNT) {
      throw new Error(
        `Некорректное количество полей: ожидалось ${TSV_FIELD_COUNT}, получено ${lines.length}`
      );
    }

    const [
      title,
      description,
      postDate,
      city,
      previewImage,
      photos,
      isPremium,
      isFavorite,
      rating,
      type,
      rooms,
      guests,
      price,
      amenities,
      authorName,
      authorEmail,
      authorAvatar,
      authorPassword,
      authorType,
      commentsCount,
      latitude,
      longitude,
    ] = lines.map((line) => line.trim());

    return {
      title,
      description,
      postDate: new Date(postDate),
      city: TsvFileReader.parseCity(city),
      previewImage,
      photos: photos.split(';'),
      isPremium: isPremium === 'true',
      isFavorite: isFavorite === 'true',
      rating: Number(rating),
      type: TsvFileReader.parseOfferType(type),
      rooms: Number(rooms),
      guests: Number(guests),
      price: Number(price),
      amenities: amenities.split(';').map(TsvFileReader.parseAmenity),
      author: {
        name: authorName,
        email: authorEmail,
        avatar: authorAvatar || undefined,
        password: authorPassword,
        type: TsvFileReader.parseUserType(authorType),
      },
      commentsCount: Number(commentsCount),
      coordinates: {
        latitude: Number(latitude),
        longitude: Number(longitude),
      },
    };
  }

  private static parseCity(value: string): City {
    if (!isCity(value)) {
      throw new Error(`Неизвестный город: ${value}`);
    }

    return value;
  }

  private static parseOfferType(value: string): OfferType {
    if (!isOfferType(value)) {
      throw new Error(`Неизвестный тип жилья: ${value}`);
    }

    return value;
  }

  private static parseUserType(value: string): UserType {
    if (!isUserType(value)) {
      throw new Error(`Неизвестный тип пользователя: ${value}`);
    }

    return value;
  }

  private static parseAmenity(value: string): Amenity {
    const amenity = value.trim();
    if (!isAmenity(amenity)) {
      throw new Error(`Неизвестное удобство: ${amenity}`);
    }

    return amenity;
  }
}
