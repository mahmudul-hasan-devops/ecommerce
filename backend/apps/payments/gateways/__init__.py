from .stripe_gateway import StripeGateway
from .sslcommerz_gateway import SSLCommerzGateway
from .bkash_gateway import BkashGateway
from .cod_gateway import CODGateway


def get_gateway(name):
    mapping = {
        'stripe': StripeGateway,
        'sslcommerz': SSLCommerzGateway,
        'bkash': BkashGateway,
        'nagad': BkashGateway,   # placeholder — reuses bKash-style workflow
        'rocket': BkashGateway,  # placeholder
        'cod': CODGateway,
    }
    cls = mapping.get(name)
    if not cls:
        raise ValueError(f'Unsupported gateway: {name}')
    return cls()
