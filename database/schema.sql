create database oc_creator;

use oc_creator;

create table user (
id_user int not null auto_increment,
login varchar(150) not null unique,
senha varchar(30) not null,
nick varchar(30) not null,
primary key (id_user));

create table personagem_original (
id_personagem int not null auto_increment,
id_user int not null,
nome varchar(50) not null,
lore mediumtext,
idade int null,
aparencia mediumtext,
poder mediumtext,
primary key (id_personagem),
foreign key (id_user) references user(id_user) on delete cascade);

create table personagem_postado (
id_post int not null auto_increment,
id_personagem int not null,
descricao mediumtext,
keywords varchar(200),
tags varchar(150),
primary key (id_post),
 foreign key (id_personagem) references personagem_original(id_personagem) on delete cascade);

create table perfil (
id_user int not null,
foto mediumtext,
personagens int not null default 0,
id_post_destaque int null,
primary key (id_user),
foreign key (id_user) references user(id_user) on delete cascade);

alter table perfil
    add foreign key (id_post_destaque) references personagem_postado(id_post) on delete set null;
