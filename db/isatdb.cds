namespace com.cy.isat;

using {cuid, managed} from '@sap/cds/common';
type ApprovalStatus : String enum {
    Pending;
    Approved;
    Rejected;
}

entity Gamify_Role : cuid, managed {
    roleid      : String(10);
    rolename    : String(30);
    description : String(1111);
}

entity Gamify_Users : cuid, managed {
    name       : localized String(30);
    email      : localized String(30);
    department : localized String(20);
    empid      : localized String(10);
    passcode   : localized String(20);
} 

entity Gamify_UserRoles : cuid, managed {
    user : Association to Users;
    role : Association to Gamify_Role;
}

entity Gamify_KPIS : cuid, managed {
    name        : String(111);
    description : String(1111);
    weight      : Double;
    score       : Double;
    uom         : String(10);
}

entity Gamify_EmpPerformance : cuid, managed {
    user        : Association to Users;
    scoredvalue : Double;
    kpiscore    : Double;
    kpis        : Association to Gamify_KPIS;
}

entity Gamify_Tasks : cuid, managed {
    name        : String(30);
    description : String(1111);
    kpi         : Association to Gamify_KPIS;
    module      : String(30);
    score       : Double;
}



entity aut_usecases : cuid, managed {
    name               : String(100);
    description        : String(1000);
    customer           : String(30);
    fowner             : String(30);
    towner             : String(30);
    module             : String(30);
    sowner             : String(30);
    duration           : String(30);
    businessvalue      : Decimal(10, 2);
    tags               : String(500);
    explore            : String(30) default 'Open';
    dev                : String(30) default 'Open';
    valid              : String(30) default 'Open';
    rtgl               : String(30) default 'Open';
    status             : String(30);
    approved           : ApprovalStatus default 'Pending';
    tasks              : Composition of many Tasklists
                             on tasks.usecase = $self;
    users              : Composition of many Users
                             on users.usecase = $self;
    systemDetails      : Composition of many SystemDetails
                             on systemDetails.usecase = $self;
    referenceDocuments : Composition of many ReferenceDocuments
                             on referenceDocuments.usecase = $self;
}




entity Tasklists {
    key TaskID         : Integer @cds.autoIncrement;
        Description    : String;
        AssignedTo     : String(50);
        Tags           : String(50);
        Priority       : String(50);
        Status         : String(30);
        Duration       : String(30);
        StartDate      : DateTime;
        EndDate        : DateTime;
        ParentID       : Integer;
        HierarchyLevel : Integer;
        DrillState     : String(10);
        usecase        : Association to aut_usecases;
}


entity Users : cuid, managed {
    User    : String(50);
    Email   : String(100);
    Skill   : String(50);
    usecase : Association to aut_usecases
}

entity SystemDetails : cuid, managed {
    Type              : String(50);
    Name              : String(100);
    Details           : String(500);
    AdditionalDetails : String(500);
    usecase           : Association to aut_usecases;
}

entity ReferenceDocuments : cuid, managed {
    documentName  : String(200);
    documentType  : String(50);
    sharePointUrl : String(500);
    usecase       : Association to aut_usecases;
}

entity aut_stages : cuid, managed {
    name        : String(30);
    description : String(1111);
}

entity aut_relations : cuid, managed {
    fromtable : String(30);
    fromid    : String(100);
    totable   : String(30);
    toid      : String(100);
    value     : String(50);
}