import { LogisticsTable } from '../../src/components/logistics/LogisticsTable';

describe('LogisticsTable', () => {
    it('показує завантаження та помилку', () => {
        const loadingStub = cy.stub().returns({
            data: [],
            loading: true,
            error: null,
            postData: cy.stub(),
        });
        cy.mount(<LogisticsTable useFetchHook={loadingStub} />);
        cy.contains('Завантаження рейсів...').should('be.visible');

        const errorStub = cy.stub().returns({
            data: [],
            loading: false,
            error: 'Мережева помилка',
            postData: cy.stub(),
        });
        cy.mount(<LogisticsTable useFetchHook={errorStub} />);
        cy.contains('Помилка: Мережева помилка').should('be.visible');
    });

    it('відображає список рейсів у таблиці', () => {
        const fetchStub = cy.stub().returns({
            data: [
                { id: 1, routeNumber: 10, car: 'Ford Transit', location: 'Львів', cargoCount: 25, status: 'В дорозі' },
                { id: 2, car: 'Mercedes Sprinter', location: 'Ужгород', cargoCount: 40, status: 'Виконано' },
            ],
            loading: false,
            error: null,
            postData: cy.stub(),
        });

        cy.mount(<LogisticsTable useFetchHook={fetchStub} />);

        cy.contains('td', '10').should('be.visible');
        cy.contains('td', '2').should('be.visible');
        cy.contains('td', 'Ford Transit').should('be.visible');
        cy.contains('td', 'Львів').should('be.visible');
        cy.contains('В дорозі').should('be.visible');
        cy.contains('Виконано').should('be.visible');
    });

    it('відкриває форму та додає новий рейс', () => {
        const postDataStub = cy.stub().resolves({
            id: 3,
            routeNumber: 2,
            car: 'IVECO Daily',
            location: 'Мукачево',
            cargoCount: 15,
            status: 'Виконано',
        });

        const fetchStub = cy.stub().returns({
            data: [{ id: 1, routeNumber: 1, car: 'Ford Transit', location: 'Київ', cargoCount: 10, status: 'В дорозі' }],
            loading: false,
            error: null,
            postData: postDataStub,
        });

        cy.mount(<LogisticsTable useFetchHook={fetchStub} />);

        cy.contains('button', '+ Створити рейс').click();
        cy.get('form').submit();
        cy.wrap(postDataStub).should('not.have.been.called');

        cy.get('input[name="routeNumber"]').type('2');
        cy.get('input[name="car"]').type('IVECO Daily');
        cy.get('input[name="location"]').type('Мукачево');
        cy.get('input[name="cargoCount"]').type('15');
        cy.get('select[name="status"]').select('Виконано');
        cy.contains('button', 'Зберегти рейс').click();

        cy.wrap(postDataStub).should('have.been.calledOnce');
        cy.contains('td', 'IVECO Daily').should('be.visible');
        cy.get('form').should('not.exist');
    });

    it('додає рейс у порожній список та обробляє невдале збереження', () => {
        const postDataStub = cy.stub();
        postDataStub.onCall(0).resolves({
            id: 9,
            routeNumber: 77,
            car: 'DAF XF',
            location: 'Дніпро',
            cargoCount: 0,
            status: 'В дорозі',
        });
        postDataStub.onCall(1).resolves(null);

        const fetchStub = cy.stub().returns({
            data: [],
            loading: false,
            error: null,
            postData: postDataStub,
        });

        cy.mount(<LogisticsTable useFetchHook={fetchStub} />);

        cy.contains('button', '+ Створити рейс').click();
        cy.get('input[name="routeNumber"]').type('77');
        cy.get('input[name="car"]').type('DAF XF');
        cy.get('input[name="location"]').type('Дніпро');
        cy.contains('button', 'Зберегти рейс').click();

        cy.contains('td', '77').should('be.visible');
        cy.contains('td', 'DAF XF').should('be.visible');
        cy.contains('button', '+ Створити рейс').click();
        cy.get('input[name="routeNumber"]').type('5');
        cy.get('input[name="car"]').type('MAN');
        cy.get('input[name="location"]').type('Стрий');
        cy.contains('button', 'Зберегти рейс').click();

        cy.get('form').should('be.visible');
        cy.contains('td', 'MAN').should('not.exist');
    });
});