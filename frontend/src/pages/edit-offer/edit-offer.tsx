import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Spinner from '../../components/spinner/spinner';
import OfferForm from '../../components/offer-form/offer-form';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { editOffer, fetchOffer } from '../../store/action';
import { getIsOfferLoading, getOffer, getOfferLoadId } from '../../store/site-data/selectors';
import { getUser } from '../../store/user-process/selectors';
import { Offer } from '../../types/types';

const EditOffer = (): JSX.Element => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const isOfferLoading = useAppSelector(getIsOfferLoading);
  const offer = useAppSelector(getOffer);
  const offerLoadId = useAppSelector(getOfferLoadId);
  const user = useAppSelector(getUser);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      const request = dispatch(fetchOffer(id));
      return () => request.abort();
    }
  }, [id, dispatch]);

  if (isOfferLoading || offerLoadId !== id) {
    return <Spinner />;
  }

  if (!offer) {
    return <p role="alert">Could not load this offer.</p>;
  }

  if (offer.host.email !== user.trim().toLowerCase()) {
    return <p role="alert">Only the host can edit this offer.</p>;
  }

  const handleFormSubmit = async (offerData: Offer, photos: string[]) => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    await dispatch(editOffer({ ...offerData, photos }));
    setIsSubmitting(false);
  };

  return (
    <main className="page__main">
      <div className="container">
        <section>
          <h1>Edit offer</h1>
          <OfferForm key={offer.id} offer={offer} onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />
        </section>
      </div>
    </main>
  );
};

export default EditOffer;
