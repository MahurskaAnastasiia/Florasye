import { WarehouseTable } from '../../src/components/warehouse/WarehouseTable';

describe('WarehouseTable', () => {
    it('показує завантаження та помилку', () => {
        const empty = [];

        cy.mount(
            <WarehouseTable
                useFetchHook={cy.stub().returns({ data: empty, loading: true, error: null, postData: cy.stub() })}
            />
        );
        cy.contains('Завантаження товарів зі складу...').should('be.visible');

        cy.mount(
            <WarehouseTable
                useFetchHook={cy.stub().returns({ data: empty, loading: false, error: 'Помилка бази даних', postData: cy.stub() })}
            />
        );
        cy.contains('Помилка: Помилка бази даних').should('be.visible');
    });

    it('відображає квіти, терміни та шукає по таблиці', () => {
        const flowers = [
            { id: '1', name: 'Троянда Avalanche', category: 'Троянди', count: 1, buyPrice: 30, sellPrice: 60, expiryDays: 1, isDefect: false },
            { id: '2', name: 'Тюльпан Strong Gold', category: 'Тюльпани', count: 3, buyPrice: 15, sellPrice: 35, expiryDays: 3, isDefect: false },
            { id: '3', name: 'Лілія Біла', category: 'Лілії', count: 5, buyPrice: 40, sellPrice: 80, expiryDays: 11, isDefect: false },
            { id: '4', name: 'Хризантема Мікс', category: 'Хризантеми', count: 2, buyPrice: 20, sellPrice: 45, expiryDays: 2, isDefect: true },
        ];

        const fetchResult = { data: flowers, loading: false, error: null, postData: cy.stub() };
        cy.mount(<WarehouseTable useFetchHook={cy.stub().returns(fetchResult)} />);

        cy.contains('1 день (критично)').should('be.visible');
        cy.contains('3 дні').should('be.visible');
        cy.contains('11 днів').should('be.visible');
        cy.contains('Брак (2 дні)').should('be.visible');

        cy.get('input[placeholder="Вікно пошуку....."]').type('Тюльпан');
        cy.get('tbody').contains('Тюльпан Strong Gold').should('be.visible');
        cy.get('tbody').contains('Троянда Avalanche').should('not.exist');

        cy.get('input[placeholder="Вікно пошуку....."]').clear().type('брак');
        cy.get('tbody').contains('Хризантема Мікс').should('be.visible');

        cy.get('input[placeholder="Вікно пошуку....."]').clear();
        cy.get('tbody').contains('Троянда Avalanche').should('be.visible');
    });

    it('додає звичайну квітку та брак через форму', () => {
        const postDataStub = cy.stub();
        postDataStub.onCall(0).resolves({
            id: '10',
            name: 'Півонія Coral',
            category: 'Інше',
            count: 4,
            buyPrice: 50,
            sellPrice: 95,
            expiryDays: 7,
            isDefect: false,
        });
        postDataStub.onCall(1).resolves({
            id: '11',
            name: 'Гвоздика',
            category: 'Інше',
            count: 2,
            buyPrice: 10,
            sellPrice: 20,
            expiryDays: 2,
            isDefect: true,
        });
        postDataStub.onCall(2).resolves(null);

        const fetchResult = { data: [], loading: false, error: null, postData: postDataStub };
        cy.mount(<WarehouseTable useFetchHook={cy.stub().returns(fetchResult)} />);

        cy.contains('button', 'ДОДАТИ КВІТИ').click();
        cy.get('form').submit();
        cy.wrap(postDataStub).should('not.have.been.called');

        cy.get('input[name="name"]').type('Півонія Coral');
        cy.get('input[name="count"]').type('4');
        cy.get('input[name="buyPrice"]').type('50');
        cy.get('input[name="sellPrice"]').type('95');
        cy.get('input[name="expiryDays"]').type('7');
        cy.contains('button', 'Зберегти в Firestore').click();

        cy.get('tbody').contains('Півонія Coral').should('be.visible');
        cy.get('form').should('not.exist');
        cy.contains('button', 'ДОДАТИ БРАК').click();
        cy.get('input[name="name"]').type('Гвоздика');
        cy.get('input[name="count"]').type('2');
        cy.get('input[name="buyPrice"]').type('10');
        cy.get('input[name="sellPrice"]').type('20');
        cy.get('input[name="expiryDays"]').clear().type('6');
        cy.contains('button', 'Зберегти в Firestore').click();

        cy.get('tbody').contains('Гвоздика').should('be.visible');
        cy.contains('button', 'ДОДАТИ КВІТИ').click();
        cy.get('input[name="name"]').type('Тимчасова квітка');
        cy.contains('button', 'Зберегти в Firestore').click();
        cy.get('form').should('be.visible');
        cy.get('tbody').contains('Тимчасова квітка').should('not.exist');
    });

    it('списує або видаляє квітку при натисканні Списати', () => {
        const docStub = cy.stub().returns('doc-ref');
        const updateStub = cy.stub().resolves();
        const deleteStub = cy.stub().resolves();

        const fetchResult = {
            data: [
                { id: 'f1', name: 'Троянда', category: 'Троянди', count: 2, buyPrice: 20, sellPrice: 40, expiryDays: 5, isDefect: false },
                { id: 'f2', name: 'Ірис', category: 'Іриси', count: 1, buyPrice: 15, sellPrice: 30, expiryDays: 4, isDefect: false },
            ],
            loading: false,
            error: null,
            postData: cy.stub(),
        };

        cy.mount(
            <WarehouseTable
                useFetchHook={cy.stub().returns(fetchResult)}
                docFn={docStub}
                updateDocFn={updateStub}
                deleteDocFn={deleteStub}
                dbInstance={{}}
            />
        );

        cy.contains('tr', 'Троянда').within(() => {
            cy.contains('button', 'Списати').click();
        });
        cy.wrap(updateStub).should('have.been.calledOnce');
        cy.contains('tr', 'Троянда').should('contain.text', '1 шт.');
        cy.contains('tr', 'Ірис').within(() => {
            cy.contains('button', 'Списати').click();
        });
        cy.wrap(deleteStub).should('have.been.calledOnce');
        cy.contains('tr', 'Ірис').should('not.exist');
    });
});