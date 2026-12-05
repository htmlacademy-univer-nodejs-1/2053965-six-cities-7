import {OfferFieldsDto} from './offer-fields.dto.js';

export type UpdateOfferDto = Partial<OfferFieldsDto>;
export const UpdateOfferDto: new () => UpdateOfferDto = OfferFieldsDto;
