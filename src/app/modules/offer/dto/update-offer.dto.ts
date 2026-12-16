import {CreateOfferDto} from './create-offer.dto.js';

export type UpdateOfferDto = Partial<CreateOfferDto>;
export const UpdateOfferDto: new () => UpdateOfferDto = CreateOfferDto;
