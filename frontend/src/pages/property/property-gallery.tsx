import { getOfferImageSource } from '../../offer-images';

type PropertyGalleryProps = {
  images: string[];
};

const PropertyGallery = ({ images }: PropertyGalleryProps): JSX.Element => (
  <div className="property__gallery-container container">
    <div className="property__gallery">
      {images.map((image) => (
        <div key={image} className="property__image-wrapper">
          <img className="property__image" src={getOfferImageSource(image)} alt="Studio" />
        </div>
      ))}
    </div>
  </div>
);

export default PropertyGallery;
