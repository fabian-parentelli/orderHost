import { customerRepository } from '../repositories/index.repositories.js';
import { ErrorCustom } from '../utils/custom-exceptions.utils.js';
import { validation } from '../validates/customer/customer.val.js';

const postCustomer = async (body, user) => {
    const customer = validation.postCustomer(body);
    const exist = await customerRepository.getOne({ name: customer.name, phone: customer.phone || undefined }, { _id: 1 });
    if (exist) throw new ErrorCustom('El cliente ya existe');
    const result = await customerRepository.postCustomer(customer);
    if (!result) throw new ErrorCustom('Error al crear el cliente');
    return { status: 'success', result };
};

const putCustomer = async (id, body) => {
    const customerBody = Object.fromEntries(
        Object.entries(body).filter(([key]) => !['_id', '__v', 'id'].includes(key)),
    );
    const customer = validation.postCustomer(customerBody);
    const result = await customerRepository.update({ _id: id, ...customer });
    if (!result) throw new ErrorCustom('Error al editar el cliente');
    return { status: 'success', result };
};

const deleteCustomer = async id => {
    const result = await customerRepository.delete(id);
    if (!result) throw new ErrorCustom('El cliente no existe');
    return { status: 'success', result };
};

const getCustomers = async (query) => {
    const { filter, page } = validation.getCustomers(query);
    const result = await customerRepository.getCustomers(filter, page);
    if (!result) throw new ErrorCustom('Error al obtener los clientes');
    return { status: 'success', result };
};

export { postCustomer, putCustomer, getCustomers, deleteCustomer };
