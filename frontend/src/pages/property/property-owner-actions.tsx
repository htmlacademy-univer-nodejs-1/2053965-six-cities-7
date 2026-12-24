import { useState } from 'react';
import { Link } from 'react-router-dom';

import { AppRoute } from '../../const';
import { useAppDispatch } from '../../hooks';
import { deleteOffer } from '../../store/action';

type PropertyOwnerActionsProps = {
  offerId: string;
};

const PropertyOwnerActions = ({ offerId }: PropertyOwnerActionsProps): JSX.Element => {
  const dispatch = useAppDispatch();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = async () => {
    if (isDeleting) {
      return;
    }

    setIsDeleting(true);
    await dispatch(deleteOffer(offerId));
    setIsDeleting(false);
  };

  return (
    <div className="property__controls">
      <Link
        to={`${AppRoute.Property}/${offerId}${AppRoute.Edit}`}
        className="property__edit-link"
      >
        Edit
      </Link>
      <button
        className="property__delete-button"
        type="button"
        onClick={handleDeleteClick}
        disabled={isDeleting}
      >
        Delete
      </button>
    </div>
  );
};

export default PropertyOwnerActions;
